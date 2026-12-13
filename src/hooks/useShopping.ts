import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Store } from '../types';
import { loadStore, saveStore } from '../services/storage';
import {
  getCurrentSession,
  subscribeToAuth,
  loadCloudStore,
  saveCloudStore,
  signInWithGoogle,
  signOut,
  supabaseConfigured,
  type CloudStatus
} from '../services/supabase';

export function useShopping() {
  const [store, setStore] = useState<Store>(loadStore);
  const [saveError, setSaveError] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(supabaseConfigured ? 'offline' : 'desativada');
  const skipNextSave = useRef(false);

  useEffect(() => {
    try {
      saveStore(store);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }

    if (!user || skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    setCloudStatus('sincronizando');
    const timeout = window.setTimeout(() => {
      saveCloudStore(user, store)
        .then(() => setCloudStatus('sincronizado'))
        .catch(() => setCloudStatus('erro'));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [store, user]);

  useEffect(() => {
    if (!supabaseConfigured) return;
    void getCurrentSession()
      .then(session => setUser(session?.user ?? null))
      .catch(() => setCloudStatus('erro'));
    return subscribeToAuth(nextUser => setUser(nextUser));
  }, []);

  useEffect(() => {
    if (!user) {
      setCloudStatus(supabaseConfigured ? 'offline' : 'desativada');
      return;
    }
    setCloudStatus('sincronizando');
    void loadCloudStore(user)
      .then(remoteStore => {
        if (remoteStore) {
          skipNextSave.current = true;
          setStore(remoteStore);
          saveStore(remoteStore);
        }
        setCloudStatus('sincronizado');
      })
      .catch(() => setCloudStatus('erro'));
  }, [user]);

  async function signIn() {
    if (!supabaseConfigured) {
      setCloudStatus('desativada');
      throw new Error('Configure as variaveis de ambiente do Supabase.');
    }
    await signInWithGoogle();
  }

  async function signOutCloud() {
    await signOut();
    setUser(null);
  }

  return { store, setStore, saveError, user, cloudStatus, signIn, signOutCloud };
}
