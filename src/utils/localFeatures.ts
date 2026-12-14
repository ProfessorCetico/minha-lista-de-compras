import type {ConsumptionRecord, Product, Promotion, StorePrice} from '../types';

export function getNextPurchaseDate(records:ConsumptionRecord[],productName:string):Date|null{
  const latest=records
    .filter(record=>record.productName.toLocaleLowerCase('pt-BR')===productName.toLocaleLowerCase('pt-BR'))
    .reduce<ConsumptionRecord|undefined>((current,record)=>
      !current||record.consumedAt>current.consumedAt?record:current,undefined);
  if(!latest)return null;
  const next=new Date(latest.consumedAt);
  next.setDate(next.getDate()+latest.daysUntilRepeat);
  return next;
}

export function activePromotions(promotions:Promotion[],now=new Date()):Promotion[]{
  const time=now.getTime();
  return promotions.filter(promotion=>
    new Date(promotion.startsAt).getTime()<=time&&new Date(promotion.endsAt).getTime()>=time
  );
}

export function matchingWatchedPromotions(
  promotions:Promotion[],
  products:Product[],
  now=new Date()
):Promotion[]{
  const watched=products.filter(product=>product.watchingPrice);
  return activePromotions(promotions,now).filter(promotion=>
    watched.some(product=>
      product.name.toLocaleLowerCase('pt-BR')===promotion.productName.toLocaleLowerCase('pt-BR')&&
      (!product.priceCents||promotion.priceCents<product.priceCents)
    )
  );
}

export function newestPrices(prices:StorePrice[]):StorePrice[]{
  return [...prices].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
}
