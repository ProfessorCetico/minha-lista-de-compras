import { Capacitor } from '@capacitor/core';
import type { Store } from '../types';
import { isStore } from './storage';
import { mergeStores, createSyncSnapshot, type SyncSnapshot } from './storeSync';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const driveScope = 'https://www.googleapis.com/auth/drive.appdata openid email';
const fileName = 'miaulist-store.json';

export const googleDriveConfigured = Boolean(clientId);

export interface GoogleDriveAccount {
  accountId: string;
  email: string;
  accessToken: string;
}

export type CloudStatus = 'local' | 'conectando' | 'sincronizando' | 'sincronizado' | 'erro';

function googleOAuth() {
  if (!window.google?.accounts.oauth2) throw new Error('O serviço de login Google ainda está carregando. Tente novamente.');
  return window.google.accounts.oauth2;
}

export async function connectGoogleDrive(): Promise<GoogleDriveAccount> {
  if (!clientId) throw new Error('Configure VITE_GOOGLE_CLIENT_ID para ativar a sincronização Google Drive.');
  if (Capacitor.isNativePlatform()) {
    throw new Error('No APK nativo, use o MiauList no Chrome ou instale a PWA pelo navegador para sincronizar com o Google Drive.');
  }
  const oauth = googleOAuth();
  const token = await new Promise<string>((resolve, reject) => {
    const tokenClient = oauth.initTokenClient({
      client_id: clientId,
      scope: driveScope,
      callback: response => {
        if (response.error || !response.access_token) {
          reject(new Error(response.error ?? 'O Google não retornou um token de acesso.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: error => reject(new Error(error.message ?? `Falha no login Google: ${error.type}`))
    });
    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });

  const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!profileResponse.ok) throw new Error(`Não foi possível confirmar a conta Google (HTTP ${profileResponse.status}).`);
  const profile: { sub?: string; email?: string } = await profileResponse.json();
  if (!profile.sub || !profile.email) throw new Error('O Google não retornou os dados da conta.');
  return { accountId: profile.sub, email: profile.email, accessToken: token };
}

async function driveRequest(account: GoogleDriveAccount, url: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set('Authorization', `Bearer ${account.accessToken}`);
  const response = await fetch(url, {
    ...init,
    headers
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Google Drive respondeu ${response.status}${detail ? `: ${detail}` : '.'}`);
  }
  return response;
}

async function findStoreFile(account: GoogleDriveAccount): Promise<string | null> {
  const params = new URLSearchParams({
    spaces: 'appDataFolder',
    pageSize: '100',
    fields: 'files(id,name)',
    q: `name = '${fileName}' and 'appDataFolder' in parents and trashed = false`
  });
  const response = await driveRequest(account, `https://www.googleapis.com/drive/v3/files?${params}`);
  const result: { files?: Array<{ id: string }> } = await response.json();
  return result.files?.[0]?.id ?? null;
}

export async function loadDriveStore(account: GoogleDriveAccount): Promise<Store | null> {
  const fileId = await findStoreFile(account);
  if (!fileId) return null;
  const response = await driveRequest(account, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`);
  const data: unknown = await response.json();
  if (!isStore(data)) throw new Error('O arquivo de dados do Google Drive está inválido; os dados locais foram mantidos.');
  return data;
}

export async function saveDriveStore(account: GoogleDriveAccount, store: Store): Promise<void> {
  const fileId = await findStoreFile(account);
  const body = JSON.stringify(store);
  if (fileId) {
    await driveRequest(account, `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body
    });
    return;
  }

  const boundary = `miaulist_${crypto.randomUUID().replace(/-/g, '')}`;
  const metadata = JSON.stringify({ name: fileName, parents: ['appDataFolder'] });
  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    body,
    `--${boundary}--`,
    ''
  ].join('\r\n');
  await driveRequest(account, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipartBody
  });
}

export async function synchronizeDriveStore(
  account: GoogleDriveAccount,
  localStore: Store,
  baseline: SyncSnapshot | null,
  chooseConflict: (listId: string, localName: string, remoteName: string) => 'local' | 'remote'
): Promise<{ store: Store; snapshot: SyncSnapshot }> {
  const remoteStore = await loadDriveStore(account);
  const store = remoteStore
    ? await mergeStores(baseline, localStore, remoteStore, chooseConflict)
    : localStore;
  await saveDriveStore(account, store);
  return { store, snapshot: await createSyncSnapshot(store) };
}
