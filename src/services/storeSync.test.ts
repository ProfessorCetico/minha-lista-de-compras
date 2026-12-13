import { describe, expect, it, vi } from 'vitest';
import type { ShoppingList, Store } from '../types';
import { createSyncSnapshot, mergeStores } from './storeSync';

function list(id: string, name: string): ShoppingList {
  return { id, name, products: [] };
}

function store(...lists: ShoppingList[]): Store {
  return { activeId: lists[0].id, lists };
}

describe('mergeStores', () => {
  it('combines separate lists and keeps a local-only edit', async () => {
    const original = list('weekly', 'Semana');
    const baseline = await createSyncSnapshot(store(original));
    const local = store(list('weekly', 'Semana local'));
    const remote = store(original, list('party', 'Festa'));
    const chooseConflict = vi.fn(() => 'remote' as const);

    const merged = await mergeStores(baseline, local, remote, chooseConflict);

    expect(merged.lists.map(item => item.name)).toEqual(['Semana local', 'Festa']);
    expect(chooseConflict).not.toHaveBeenCalled();
  });

  it('asks which version to keep when the same list changed on both devices', async () => {
    const baseline = await createSyncSnapshot(store(list('weekly', 'Semana')));
    const local = store(list('weekly', 'Semana no celular'));
    const remote = store(list('weekly', 'Semana no site'));
    const chooseConflict = vi.fn(() => 'remote' as const);

    const merged = await mergeStores(baseline, local, remote, chooseConflict);

    expect(chooseConflict).toHaveBeenCalledWith('weekly', 'Semana no celular', 'Semana no site');
    expect(merged.lists[0].name).toBe('Semana no site');
  });

  it('does not restore a locally deleted list when the remote copy is unchanged', async () => {
    const baseline = await createSyncSnapshot(store(list('weekly', 'Semana')));
    const local = store(list('new-local', 'Nova'));
    const remote = store(list('weekly', 'Semana'), list('new-remote', 'Remota'));

    const merged = await mergeStores(baseline, local, remote, () => 'remote');

    expect(merged.lists.map(item => item.id)).toEqual(['new-local', 'new-remote']);
  });

  it('uses the cloud copy instead of an untouched first-run local list', async () => {
    const local = store(list('empty-local', 'Compras da semana'));
    const remote = store(list('cloud', 'Lista existente'));

    const merged = await mergeStores(null, local, remote, () => 'local');

    expect(merged).toEqual(remote);
  });
});
