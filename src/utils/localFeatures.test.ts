import {describe,expect,it} from 'vitest';
import type {ConsumptionRecord,Product,Promotion} from '../types';
import {activePromotions,getNextPurchaseDate,matchingWatchedPromotions} from './localFeatures';

const record=(overrides:Partial<ConsumptionRecord>={}):ConsumptionRecord=>({
  id:'record-1',
  productName:'Leite',
  quantity:2,
  unit:'litro',
  consumedAt:'2026-12-01T10:00:00.000Z',
  daysUntilRepeat:7,
  ...overrides
});

const product=(overrides:Partial<Product>={}):Product=>({
  id:'product-1',
  name:'Leite',
  quantity:1,
  unit:'litro',
  priceCents:600,
  category:'Laticínios',
  bought:false,
  watchingPrice:true,
  ...overrides
});

const promotion=(overrides:Partial<Promotion>={}):Promotion=>({
  id:'promotion-1',
  productName:'Leite',
  brand:'Marca',
  store:'Mercado',
  priceCents:500,
  updatedAt:'2026-12-01T10:00:00.000Z',
  startsAt:'2026-12-01T00:00:00.000Z',
  endsAt:'2026-12-31T23:59:59.000Z',
  ...overrides
});

describe('local consumer and merchant features',()=>{
  it('calculates the next purchase date from the latest consumption',()=>{
    const next=getNextPurchaseDate([
      record(),
      record({id:'record-2',consumedAt:'2026-12-10T10:00:00.000Z',daysUntilRepeat:5})
    ],'leite');
    expect(next?.toISOString()).toBe('2026-12-15T10:00:00.000Z');
    expect(getNextPurchaseDate([], 'Leite')).toBeNull();
  });

  it('only includes promotions active at the selected date',()=>{
    expect(activePromotions([
      promotion(),
      promotion({id:'expired',endsAt:'2026-11-30T23:59:59.000Z'})
    ],new Date('2026-12-14T12:00:00.000Z')).map(item=>item.id)).toEqual(['promotion-1']);
  });

  it('alerts only on cheaper active promotions for watched products',()=>{
    const matches=matchingWatchedPromotions([
      promotion(),
      promotion({id:'too-expensive',priceCents:700}),
      promotion({id:'other-product',productName:'Arroz'})
    ],[product()],new Date('2026-12-14T12:00:00.000Z'));
    expect(matches.map(item=>item.id)).toEqual(['promotion-1']);
    expect(matchingWatchedPromotions([promotion()],[product({watchingPrice:false})],
      new Date('2026-12-14T12:00:00.000Z'))).toEqual([]);
  });
});
