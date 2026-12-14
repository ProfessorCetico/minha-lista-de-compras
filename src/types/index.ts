export const categories=['Hortifruti','Açougue','Padaria','Laticínios','Mercearia','Bebidas','Limpeza','Higiene pessoal','Outros'] as const;
export const units=['unidade','kg','g','litro','ml','pacote'] as const;
export type Category=typeof categories[number];
export type Unit=typeof units[number];
export type PriceOption={id:string;brand:string;store:string;priceCents:number};
export type Product={id:string;name:string;quantity:number;unit:Unit;priceCents:number;category:Category;bought:boolean;photo?:string;priceOptions?:PriceOption[]};
export type ShoppingList={id:string;name:string;products:Product[]};
export type FamilyProfile={
  adults:number;
  children:number;
  babies:number;
  pets:number;
  dietary:string;
};
export type PrelistItem={id:string;name:string;quantity:number;unit:Unit;category:Category;reason:string};
export type Store={
  lists:ShoppingList[];
  activeId:string;
  profile?:FamilyProfile;
  profilePromptDismissedAt?:string;
  prelist?:PrelistItem[];
  prelistUpdatedAt?:string;
};
