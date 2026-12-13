import { createClient, type Session, type User } from '@supabase/supabase-js';
import type { Store } from '../types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);
export const supabase = supabaseConfigured ? createClient(url!, anonKey!) : null;

export type CloudStatus = 'desativada' | 'offline' | 'sincronizando' | 'sincronizado' | 'erro';

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signInWithGoogle(): Promise<void> {
  if (!supabase) throw new Error('Configure as variaveis de ambiente do Supabase.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function subscribeToAuth(callback: (user: User | null) => void) {
  if (!supabase) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session?.user ?? null));
  return () => data.subscription.unsubscribe();
}

export async function loadCloudStore(user: User): Promise<Store | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('shopping_stores')
    .select('data')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  return (data?.data as Store | null) ?? null;
}

export async function saveCloudStore(user: User, store: Store): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('shopping_stores')
    .upsert({ user_id: user.id, data: store, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}
