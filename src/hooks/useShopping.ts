import { useCallback, useEffect, useRef, useState } from 'react';
import type { Store } from '../types';
import { loadStore, saveStore } from '../services/storage';
import {
  connectGoogleDrive,
  googleDriveConfigured,
  synchronizeDriveStore,
  type CloudStatus,
  type GoogleDriveAccount
} from '../services/googleDrive';
import { loadDriveOwner, loadSyncSnapshot, saveDriveOwner, saveSyncSnapshot, type SyncSnapshot } from '../services/storeSync';

function sameStore(first: Store, second: Store) {
  return JSON.stringify(first) === JSON.stringify(second);
}

export function useShopping() {
  const [store, setStore] = useState<Store>(loadStore);
  const [saveError, setSaveError] = useState(false);
  const [account, setAccount] = useState<GoogleDriveAccount | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncReadyFor, setSyncReadyFor] = useState<string | null>(null);
  const storeRef = useRef(store);
  const accountRef = useRef(account);
  const baselineRef = useRef<SyncSnapshot | null>(null);
  const syncingRef = useRef(false);
  const syncPendingRef = useRef(false);
  const performSyncRef = useRef<(target: GoogleDriveAccount) => Promise<void>>(async () => undefined);
  storeRef.current = store;
  accountRef.current = account;

  const performSync = useCallback(async (target: GoogleDriveAccount) => {
    if (syncingRef.current) {
      syncPendingRef.current = true;
      return;
    }

    syncingRef.current = true;
    setCloudStatus('sincronizando');
    setSyncError(null);
    try {
      let completed = false;
      for (let attempt = 0; attempt < 5; attempt++) {
        syncPendingRef.current = false;
        const localSnapshot = storeRef.current;
        const currentBaseline = baselineRef.current;
        const result = await synchronizeDriveStore(
          target,
          localSnapshot,
          currentBaseline,
          (listId, localName, remoteName) => window.confirm(
            `A lista "${localName}" mudou neste aparelho e "${remoteName}" mudou no Google Drive.\n\n` +
            `OK mantém a versão deste aparelho; Cancelar usa a versão do Google Drive.`
          )
            ? 'local'
            : 'remote'
        );

        if (accountRef.current?.accountId !== target.accountId) return;
        if (!sameStore(storeRef.current, localSnapshot)) {
          syncPendingRef.current = true;
          continue;
        }

        saveSyncSnapshot(target.accountId, result.snapshot);
        saveDriveOwner(target.accountId, target.email);
        baselineRef.current = result.snapshot;
        if (!sameStore(result.store, localSnapshot)) setStore(result.store);
        setSyncReadyFor(target.accountId);
        setCloudStatus('sincronizado');
        completed = true;
        break;
      }

      if (!completed) {
        setSyncError('A lista mudou durante a sincronização. Tente sincronizar novamente.');
        setCloudStatus('erro');
        syncPendingRef.current = true;
      }
    } catch (error) {
      if (accountRef.current?.accountId === target.accountId) {
        setSyncError(error instanceof Error ? error.message : 'Não foi possível sincronizar com o Google Drive.');
        setCloudStatus('erro');
      }
    } finally {
      syncingRef.current = false;
      const currentAccount = accountRef.current;
      if (syncPendingRef.current && currentAccount) {
        window.setTimeout(() => void performSyncRef.current(currentAccount), 500);
      }
    }
  }, []);
  performSyncRef.current = performSync;

  useEffect(() => {
    try {
      saveStore(store);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [store]);

  useEffect(() => {
    if (!account) {
      baselineRef.current = null;
      setSyncReadyFor(null);
      setCloudStatus('local');
      return;
    }

    setSyncReadyFor(null);
    setCloudStatus('sincronizando');
    try {
      baselineRef.current = loadSyncSnapshot(account.accountId);
      void performSync(account);
    } catch (error) {
      setCloudStatus('erro');
      setSyncError(error instanceof Error ? error.message : 'Não foi possível iniciar a sincronização.');
    }
  }, [account, performSync]);

  useEffect(() => {
    if (!account || syncReadyFor !== account.accountId) return;
    const timeout = window.setTimeout(() => void performSync(account), 900);
    return () => window.clearTimeout(timeout);
  }, [account, store, syncReadyFor, performSync]);

  useEffect(() => {
    if (!account || syncReadyFor !== account.accountId) return;
    const interval = window.setInterval(() => void performSync(account), 30_000);
    return () => window.clearInterval(interval);
  }, [account, syncReadyFor, performSync]);

  async function signIn() {
    setCloudStatus('conectando');
    setSyncError(null);
    try {
      const connectedAccount = await connectGoogleDrive();
      const previousOwner = loadDriveOwner();
      if (previousOwner && previousOwner.accountId !== connectedAccount.accountId) {
        const confirmed = window.confirm(
          `Este aparelho contém dados sincronizados anteriormente com ${previousOwner.email}.\n\n` +
          `Deseja combinar esses dados com a conta ${connectedAccount.email}?`
        );
        if (!confirmed) {
          setCloudStatus('local');
          return;
        }
      }
      setAccount(connectedAccount);
    } catch (error) {
      setCloudStatus('erro');
      setSyncError(error instanceof Error ? error.message : 'Não foi possível conectar ao Google Drive.');
      throw error;
    }
  }

  function signOutCloud() {
    setAccount(null);
    baselineRef.current = null;
    setSyncError(null);
  }

  return {
    store,
    setStore,
    saveError,
    account,
    cloudStatus,
    syncError,
    googleDriveConfigured,
    signIn,
    signOutCloud,
    syncNow: () => account ? performSync(account) : Promise.resolve()
  };
}
