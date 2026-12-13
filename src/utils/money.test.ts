import {describe,it,expect} from 'vitest';import {parseMoney,subtotal,total} from './money';
describe('dinheiro',()=>{it('interpreta reais',()=>{expect(parseMoney('12,34')).toBe(1234);expect(parseMoney('12.34')).toBeNull()});it('calcula totais',()=>{expect(subtotal({quantity:1.5,priceCents:999})).toBe(1499);expect(total([{quantity:2,priceCents:350},{quantity:1,priceCents:199}])).toBe(899)})});
