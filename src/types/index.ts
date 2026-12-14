export const categories=['Hortifruti','Açougue','Padaria','Laticínios','Mercearia','Bebidas','Limpeza','Higiene pessoal','Outros'] as const;
export const units=['unidade','kg','g','litro','ml','pacote'] as const;
export type Category=typeof categories[number];
export type Unit=typeof units[number];
export type PriceOption={id:string;brand:string;store:string;priceCents:number};
export type Product={id:string;name:string;quantity:number;unit:Unit;priceCents:number;category:Category;bought:boolean;photo?:string;priceOptions?:PriceOption[];watchingPrice?:boolean};
export type ShoppingList={id:string;name:string;products:Product[]};
export type FamilyProfile={
  adults:number;
  children:number;
  babies:number;
  pets:number;
  dietary:string;
};
export type UserRole='consumer'|'merchant';
export type StorePrice={
  id:string;
  productName:string;
  brand:string;
  store:string;
  priceCents:number;
  updatedAt:string;
};
export type Promotion=StorePrice&{
  startsAt:string;
  endsAt:string;
};
export type ConsumptionRecord={
  id:string;
  productName:string;
  quantity:number;
  unit:Unit;
  consumedAt:string;
  daysUntilRepeat:number;
};
export type MissingProductSuggestion={
  id:string;
  productName:string;
  region:string;
  createdAt:string;
};
export type PrelistItem={id:string;name:string;quantity:number;unit:Unit;category:Category;reason:string};
export type Store={
  lists:ShoppingList[];
  activeId:string;
  role?:UserRole;
  merchantName?:string;
  promotionAlerts?:boolean;
  prices?:StorePrice[];
  promotions?:Promotion[];
  consumptionHistory?:ConsumptionRecord[];
  missingProductSuggestions?:MissingProductSuggestion[];
  profile?:FamilyProfile;
  profilePromptDismissedAt?:string;
  prelist?:PrelistItem[];
  prelistUpdatedAt?:string;
};
