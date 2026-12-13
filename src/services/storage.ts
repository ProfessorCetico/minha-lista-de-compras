import type {Store} from '../types';
const KEY='minha-lista-v1';
export const initialStore=():Store=>{const id=crypto.randomUUID();return {activeId:id,lists:[{id,name:'Compras da semana',products:[]}]}};
export function loadStore():Store{try{const raw=localStorage.getItem(KEY);if(!raw)return initialStore();const data=JSON.parse(raw) as Store;if(!Array.isArray(data.lists)||!data.lists.length||!data.lists.every(l=>typeof l.id==='string'&&typeof l.name==='string'&&Array.isArray(l.products)))throw Error('Dados inválidos');if(!data.lists.some(l=>l.id===data.activeId))data.activeId=data.lists[0].id;return data;}catch{return initialStore()}}
export function saveStore(data:Store){localStorage.setItem(KEY,JSON.stringify(data));}
