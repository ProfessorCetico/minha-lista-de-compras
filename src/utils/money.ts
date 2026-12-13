export const formatMoney=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
export function parseMoney(text:string):number|null {const value=text.trim().replace(/\s/g,'').replace(/^R\$/,'');if(!/^\d+(?:,\d{1,2})?$/.test(value))return null;const [whole,decimal='']=value.split(',');const cents=Number(whole)*100+Number(decimal.padEnd(2,'0'));return Number.isSafeInteger(cents)&&cents<=1e11?cents:null;}
export function subtotal(p:{quantity:number;priceCents:number}){return Math.round(p.quantity*p.priceCents);}
export function total(products:{quantity:number;priceCents:number}[]){return products.reduce((sum,p)=>sum+subtotal(p),0);}
