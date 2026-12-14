import { describe, expect, it } from 'vitest';
import { buildPrelist, isPrelistDue } from './prelist';

describe('buildPrelist', () => {
  it('adds family-specific items and scales the rice quantity', () => {
    const items = buildPrelist({
      adults: 2,
      children: 2,
      babies: 1,
      pets: 1,
      dietary: 'sem-restricao'
    });

    expect(items.find(item => item.name === 'Arroz')?.quantity).toBe(3);
    expect(items.some(item => item.name === 'Iogurte')).toBe(true);
    expect(items.some(item => item.name === 'Frutas para bebê')).toBe(true);
    expect(items.some(item => item.name === 'Ração para pet')).toBe(true);
  });

  it('adds dietary alternatives without changing the base list', () => {
    const items = buildPrelist({
      adults: 1,
      children: 0,
      babies: 0,
      pets: 0,
      dietary: 'vegana'
    });

    expect(items.some(item => item.name === 'Grão-de-bico')).toBe(true);
    expect(items.some(item => item.name === 'Leite vegetal')).toBe(true);
    expect(items.some(item => item.name === 'Arroz')).toBe(true);
  });
});

describe('isPrelistDue', () => {
  it('marks a weekly prelist for refresh', () => {
    const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
    expect(isPrelistDue(eightDaysAgo)).toBe(true);
    expect(isPrelistDue(new Date().toISOString())).toBe(false);
  });
});
