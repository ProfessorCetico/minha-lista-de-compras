export const categories=['Hortifruti','Açougue','Padaria','Laticínios','Mercearia','Bebidas','Limpeza','Higiene pessoal','Outros'] as const;
export const units=['unidade','kg','g','litro','ml','pacote'] as const;
export type Category=typeof categories[number];
export type Unit=typeof units[number];
export type Product={id:string;name:string;quantity:number;unit:Unit;priceCents:number;category:Category;bought:boolean;photo?:string};
export type ShoppingList={id:string;name:string;products:Product[]};
export type Store={lists:ShoppingList[];activeId:string};
