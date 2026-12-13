import type { ShoppingList, Store } from '../types';
import { initialStore } from './storage';

export type SyncSnapshot = Record<string, string>;
const BASELINE_PREFIX = 'miaulist-drive-snapshot-v1:';
const OWNER_KEY = 'miaulist-drive-owner-v1';

export function loadSyncSnapshot(accountId: string): SyncSnapshot | null {
  const raw = localStorage.getItem(`${BASELINE_PREFIX}${accountId}`);
  if (!raw) return null;
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' ||
      !Object.values(parsed).every(hash => typeof hash === 'string')) {
    throw new Error('O marcador de sincronização local está inválido.');
  }
  return parsed as SyncSnapshot;
}

export function saveSyncSnapshot(accountId: string, snapshot: SyncSnapshot): void {
  localStorage.setItem(`${BASELINE_PREFIX}${accountId}`, JSON.stringify(snapshot));
}

export function loadDriveOwner(): { accountId: string; email: string } | null {
  const raw = localStorage.getItem(OWNER_KEY);
  if (!raw) return null;
  const owner: unknown = JSON.parse(raw);
  if (!owner || typeof owner !== 'object' ||
      typeof (owner as { accountId?: unknown }).accountId !== 'string' ||
      typeof (owner as { email?: unknown }).email !== 'string') {
    throw new Error('O registro local da conta Google está inválido.');
  }
  return owner as { accountId: string; email: string };
}

export function saveDriveOwner(accountId: string, email: string): void {
  localStorage.setItem(OWNER_KEY, JSON.stringify({ accountId, email }));
}

export async function createSyncSnapshot(store: Store): Promise<SyncSnapshot> {
  const hashes = await Promise.all(store.lists.map(async list => {
    const bytes = new TextEncoder().encode(JSON.stringify(list));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    return [list.id, hash] as const;
  }));
  return Object.fromEntries(hashes);
}

function isPristineStore(store: Store) {
  return store.lists.length === 1 &&
    store.lists[0].name === 'Compras da semana' &&
    store.lists[0].products.length === 0;
}

export async function mergeStores(
  baseline: SyncSnapshot | null,
  local: Store,
  remote: Store,
  chooseConflict: (listId: string, localName: string, remoteName: string) => 'local' | 'remote'
): Promise<Store> {
  if (!baseline && isPristineStore(local) && isPristineStore(remote)) return local;
  if (!baseline && isPristineStore(local) && !isPristineStore(remote)) return remote;
  if (!baseline && isPristineStore(remote) && !isPristineStore(local)) return local;

  const [localSnapshot, remoteSnapshot] = await Promise.all([
    createSyncSnapshot(local),
    createSyncSnapshot(remote)
  ]);
  const localLists = new Map(local.lists.map(list => [list.id, list]));
  const remoteLists = new Map(remote.lists.map(list => [list.id, list]));
  const ids = new Set([...localLists.keys(), ...remoteLists.keys()]);
  const selected = new Map<string, ShoppingList>();

  for (const id of ids) {
    const localList = localLists.get(id);
    const remoteList = remoteLists.get(id);
    const localHash = localSnapshot[id];
    const remoteHash = remoteSnapshot[id];
    const baselineHash = baseline?.[id];

    if (localHash === remoteHash) {
      if (localList) selected.set(id, localList);
      continue;
    }

    const localChanged = localHash !== baselineHash;
    const remoteChanged = remoteHash !== baselineHash;
    if (localChanged && remoteChanged) {
      const selectedSide = chooseConflict(
        id,
        localList?.name ?? 'lista excluída neste aparelho',
        remoteList?.name ?? 'lista excluída no Google Drive'
      );
      const chosenList = selectedSide === 'local' ? localList : remoteList;
      if (chosenList) selected.set(id, chosenList);
    } else {
      const chosenList = localChanged ? localList : remoteList;
      if (chosenList) selected.set(id, chosenList);
    }
  }

  const lists = [
    ...local.lists.map(list => selected.get(list.id)).filter((list): list is ShoppingList => Boolean(list)),
    ...remote.lists.map(list => selected.get(list.id)).filter((list): list is ShoppingList => list !== undefined && !localLists.has(list.id))
  ];
  if (!lists.length) return initialStore();

  const activeId = lists.some(list => list.id === local.activeId)
    ? local.activeId
    : lists.some(list => list.id === remote.activeId)
      ? remote.activeId
      : lists[0].id;
  return { activeId, lists };
}
