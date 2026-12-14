import { useEffect, useState } from 'react';
import type { Store } from '../types';
import { loadStore, saveStore } from '../services/storage';

export function useShopping() {
  const [store, setStore] = useState<Store>(loadStore);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    try {
      saveStore(store);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [store]);

  return {
    store,
    setStore,
    saveError
  };
}
