import type {ConsumptionRecord, FamilyProfile, MissingProductSuggestion, Promotion, Store, StorePrice} from '../types';
import {buildPrelist} from '../utils/prelist';

const KEY='minha-lista-v1';

export const initialStore=():Store=>{
  const id=crypto.randomUUID();
  return {
    activeId:id,
    lists:[{id,name:'Compras da semana',products:[]}],
    role:'consumer',
    promotionAlerts:false,
    prices:[],
    promotions:[],
    consumptionHistory:[],
    missingProductSuggestions:[],
    prelist:buildPrelist(),
    prelistUpdatedAt:new Date().toISOString()
  };
};

function isPrice(value:unknown):value is StorePrice{
  if(!value||typeof value!=='object')return false;
  const price=value as StorePrice;
  return typeof price.id==='string'&&typeof price.productName==='string'&&
    typeof price.brand==='string'&&typeof price.store==='string'&&
    typeof price.priceCents==='number'&&typeof price.updatedAt==='string';
}

function isPromotion(value:unknown):value is Promotion{
  return isPrice(value)&&typeof (value as Promotion).startsAt==='string'&&
    typeof (value as Promotion).endsAt==='string';
}

function isConsumption(value:unknown):value is ConsumptionRecord{
  if(!value||typeof value!=='object')return false;
  const record=value as ConsumptionRecord;
  return typeof record.id==='string'&&typeof record.productName==='string'&&
    typeof record.quantity==='number'&&record.quantity>0&&typeof record.unit==='string'&&
    typeof record.consumedAt==='string'&&typeof record.daysUntilRepeat==='number'&&
    record.daysUntilRepeat>0;
}

function isSuggestion(value:unknown):value is MissingProductSuggestion{
  if(!value||typeof value!=='object')return false;
  const suggestion=value as MissingProductSuggestion;
  return typeof suggestion.id==='string'&&typeof suggestion.productName==='string'&&
    typeof suggestion.region==='string'&&typeof suggestion.createdAt==='string';
}

export function isStore(data:unknown):data is Store{
  if(!data||typeof data!=='object')return false;
  const candidate=data as Store;
  const validLists=Array.isArray(candidate.lists)&&candidate.lists.length>0&&
    candidate.lists.every(list=>typeof list.id==='string'&&typeof list.name==='string'&&
      Array.isArray(list.products)&&list.products.every(product=>
        typeof product.id==='string'&&typeof product.name==='string'&&
        typeof product.quantity==='number'&&typeof product.unit==='string'&&
        typeof product.priceCents==='number'&&typeof product.category==='string'&&
        typeof product.bought==='boolean'&&
        (product.watchingPrice===undefined||typeof product.watchingPrice==='boolean')&&
        (product.photo===undefined||typeof product.photo==='string')&&
        (product.priceOptions===undefined||Array.isArray(product.priceOptions)&&
          product.priceOptions.every(option=>typeof option.id==='string'&&
            typeof option.brand==='string'&&typeof option.store==='string'&&
            typeof option.priceCents==='number'))
      ));

  return typeof candidate.activeId==='string'&&validLists&&
    (candidate.role===undefined||candidate.role==='consumer'||candidate.role==='merchant')&&
    (candidate.merchantName===undefined||typeof candidate.merchantName==='string')&&
    (candidate.promotionAlerts===undefined||typeof candidate.promotionAlerts==='boolean')&&
    (candidate.prices===undefined||Array.isArray(candidate.prices)&&candidate.prices.every(isPrice))&&
    (candidate.promotions===undefined||Array.isArray(candidate.promotions)&&candidate.promotions.every(isPromotion))&&
    (candidate.consumptionHistory===undefined||Array.isArray(candidate.consumptionHistory)&&candidate.consumptionHistory.every(isConsumption))&&
    (candidate.missingProductSuggestions===undefined||Array.isArray(candidate.missingProductSuggestions)&&candidate.missingProductSuggestions.every(isSuggestion));
}

export function loadStore():Store{
  try{
    const raw=localStorage.getItem(KEY);
    if(!raw)return initialStore();
    const data:unknown=JSON.parse(raw);
    if(!isStore(data))throw Error('Dados inválidos');
    if(!data.lists.some(list=>list.id===data.activeId))data.activeId=data.lists[0].id;
    data.role??='consumer';
    data.promotionAlerts??=false;
    data.prices??=[];
    data.promotions??=[];
    data.consumptionHistory??=[];
    data.missingProductSuggestions??=[];
    const updatedAt=data.prelistUpdatedAt?new Date(data.prelistUpdatedAt).getTime():0;
    if(!data.prelist||Date.now()-updatedAt>=7*24*60*60*1000){
      data.prelist=buildPrelist(data.profile);
      data.prelistUpdatedAt=new Date().toISOString();
    }
    return data;
  }catch{
    return initialStore();
  }
}

export function saveStore(data:Store){
  localStorage.setItem(KEY,JSON.stringify(data));
}
