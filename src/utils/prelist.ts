import type { FamilyProfile, PrelistItem } from '../types';

type Template = Omit<PrelistItem, 'id'>;

const BASE: Template[] = [
  { name: 'Arroz', quantity: 1, unit: 'kg', category: 'Mercearia', reason: 'Base da alimentação semanal' },
  { name: 'Feijão', quantity: 1, unit: 'kg', category: 'Mercearia', reason: 'Fonte de proteína e fibras' },
  { name: 'Leite', quantity: 6, unit: 'litro', category: 'Laticínios', reason: 'Essencial para o café da manhã' },
  { name: 'Pão', quantity: 1, unit: 'pacote', category: 'Padaria', reason: 'Item frequente da semana' },
  { name: 'Ovos', quantity: 1, unit: 'pacote', category: 'Mercearia', reason: 'Opção rápida para refeições' },
  { name: 'Banana', quantity: 1, unit: 'kg', category: 'Hortifruti', reason: 'Fruta prática para lanches' },
  { name: 'Tomate', quantity: 1, unit: 'kg', category: 'Hortifruti', reason: 'Usado em refeições do dia a dia' },
  { name: 'Detergente', quantity: 1, unit: 'unidade', category: 'Limpeza', reason: 'Item básico de limpeza' },
  { name: 'Papel higiênico', quantity: 1, unit: 'pacote', category: 'Higiene pessoal', reason: 'Item básico do lar' }
];

export function buildPrelist(profile?: FamilyProfile): PrelistItem[] {
  const people = profile ? profile.adults + profile.children + profile.babies : 2;
  const items: Template[] = [...BASE];

  if (profile?.children) {
    items.push(
      { name: 'Iogurte', quantity: Math.max(2, profile.children * 2), unit: 'unidade', category: 'Laticínios', reason: 'Lanche para crianças' },
      { name: 'Biscoito integral', quantity: profile.children, unit: 'pacote', category: 'Mercearia', reason: 'Opção prática para lanches' }
    );
  }
  if (profile?.babies) {
    items.push({ name: 'Frutas para bebê', quantity: profile.babies * 2, unit: 'unidade', category: 'Hortifruti', reason: 'Sugestão para alimentação infantil' });
  }
  if (profile?.pets) {
    items.push({ name: 'Ração para pet', quantity: profile.pets, unit: 'pacote', category: 'Outros', reason: 'Item recorrente para os pets' });
  }
  if (profile?.dietary === 'vegetariana') {
    items.push({ name: 'Grão-de-bico', quantity: 1, unit: 'pacote', category: 'Mercearia', reason: 'Fonte vegetal de proteína' });
  }
  if (profile?.dietary === 'vegana') {
    items.push(
      { name: 'Grão-de-bico', quantity: 1, unit: 'pacote', category: 'Mercearia', reason: 'Fonte vegetal de proteína' },
      { name: 'Leite vegetal', quantity: 2, unit: 'litro', category: 'Bebidas', reason: 'Alternativa ao leite animal' }
    );
  }

  return items.map(item => ({
    ...item,
    id: crypto.randomUUID(),
    quantity: item.category === 'Mercearia' && item.name === 'Arroz'
      ? Math.max(1, Math.ceil(people / 2))
      : item.quantity
  }));
}

export function getPrelistAge(updatedAt?: string): number {
  if (!updatedAt) return Number.POSITIVE_INFINITY;
  return Date.now() - new Date(updatedAt).getTime();
}

export function isPrelistDue(updatedAt?: string): boolean {
  return getPrelistAge(updatedAt) >= 7 * 24 * 60 * 60 * 1000;
}
