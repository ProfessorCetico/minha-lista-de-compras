import {useState,type FormEvent,type Dispatch,type SetStateAction} from 'react';
import {Bell,Store as StoreIcon,Tag} from 'lucide-react';
import type {Product,Store} from '../types';
import {parseMoney} from '../utils/money';
import {activePromotions,matchingWatchedPromotions,newestPrices} from '../utils/localFeatures';

type Props={store:Store;setStore:Dispatch<SetStateAction<Store>>;products:Product[]};

function dateInput(daysFromNow=0){
  const date=new Date();
  date.setDate(date.getDate()+daysFromNow);
  return date.toISOString().slice(0,10);
}

export function LocalMarketplace({store,setStore,products}:Props){
  const [productName,setProductName]=useState('');
  const [brand,setBrand]=useState('');
  const [market,setMarket]=useState(store.merchantName??'');
  const [price,setPrice]=useState('');
  const [isPromotion,setIsPromotion]=useState(false);
  const [startsAt,setStartsAt]=useState(dateInput());
  const [endsAt,setEndsAt]=useState(dateInput(7));
  const [suggestionName,setSuggestionName]=useState('');
  const [region,setRegion]=useState('');
  const [message,setMessage]=useState('');
  const role=store.role??'consumer';
  const offers=activePromotions(store.promotions??[]);
  const alerts=store.promotionAlerts?matchingWatchedPromotions(store.promotions??[],products):[];

  function saveOffer(event:FormEvent){
    event.preventDefault();
    const cents=parseMoney(price);
    if(!productName.trim()||!brand.trim()||!market.trim()||cents===null){
      setMessage('Preencha produto, marca, mercado e preço válido.');
      return;
    }
    if(isPromotion&&(!startsAt||!endsAt||endsAt<startsAt)){
      setMessage('Confira o período da promoção.');
      return;
    }
    const now=new Date().toISOString();
    const entry={id:crypto.randomUUID(),productName:productName.trim(),brand:brand.trim(),store:market.trim(),priceCents:cents,updatedAt:now};
    setStore(previous=>({
      ...previous,
      merchantName:market.trim(),
      prices:[entry,...(previous.prices??[])],
      promotions:isPromotion
        ? [{...entry,startsAt:new Date(`${startsAt}T00:00:00`).toISOString(),endsAt:new Date(`${endsAt}T23:59:59`).toISOString()},...(previous.promotions??[])]
        : previous.promotions
    }));
    setProductName('');
    setBrand('');
    setPrice('');
    setIsPromotion(false);
    setMessage(isPromotion?'Preço e promoção salvos neste aparelho.':'Preço salvo neste aparelho.');
  }

  function suggestProduct(event:FormEvent){
    event.preventDefault();
    const name=suggestionName.trim();
    if(!name)return;
    setStore(previous=>({
      ...previous,
      missingProductSuggestions:[{
        id:crypto.randomUUID(),
        productName:name,
        region:region.trim()||'Região não informada',
        createdAt:new Date().toISOString()
      },...(previous.missingProductSuggestions??[])]
    }));
    setSuggestionName('');
    setMessage('Sugestão registrada localmente para o painel do lojista.');
  }

  function dismissSuggestion(id:string){
    setStore(previous=>({
      ...previous,
      missingProductSuggestions:(previous.missingProductSuggestions??[]).filter(item=>item.id!==id)
    }));
  }

  return (
    <>
      <section className="card role-card">
        <label className="field role-select">Perfil deste aparelho
          <select
            aria-label="Perfil deste aparelho"
            value={role}
            onChange={event=>setStore(previous=>({...previous,role:event.target.value as Store['role']}))}
          >
            <option value="consumer">Consumidor</option>
            <option value="merchant">Supermercadista</option>
          </select>
        </label>
        <p className="local-only-note">Protótipo local: dados e alertas ficam neste aparelho e não são enviados a outros usuários.</p>
      </section>

      {message&&<p className="save-status" role="status">{message}</p>}

      {role==='merchant'?(
        <section className="card marketplace-card" aria-labelledby="merchant-title">
          <div className="section-heading">
            <div><p className="eyebrow">Painel local do lojista</p><h2 id="merchant-title">Preços e promoções</h2></div>
            <StoreIcon aria-hidden="true"/>
          </div>
          <form className="merchant-form" onSubmit={saveOffer}>
            <label className="field">Produto<input value={productName} maxLength={100} onChange={event=>setProductName(event.target.value)} required placeholder="Ex.: Café 500 g"/></label>
            <div className="price-option-row">
              <label className="field">Marca<input value={brand} maxLength={60} onChange={event=>setBrand(event.target.value)} required/></label>
              <label className="field">Mercado<input value={market} maxLength={80} onChange={event=>setMarket(event.target.value)} required/></label>
              <label className="field">Preço (R$)<input value={price} inputMode="decimal" onChange={event=>setPrice(event.target.value)} placeholder="0,00" required/></label>
            </div>
            <label className="check-label"><input type="checkbox" checked={isPromotion} onChange={event=>setIsPromotion(event.target.checked)}/> Publicar também como promoção</label>
            {isPromotion&&<div className="price-option-row">
              <label className="field">Começa em<input type="date" value={startsAt} onChange={event=>setStartsAt(event.target.value)} required/></label>
              <label className="field">Termina em<input type="date" value={endsAt} onChange={event=>setEndsAt(event.target.value)} required/></label>
            </div>}
            <button className="heart-primary" type="submit">Salvar preço</button>
          </form>

          <h3>Sugestões de produtos em falta ({store.missingProductSuggestions?.length??0})</h3>
          {(store.missingProductSuggestions??[]).length===0
            ? <p className="muted-text">Nenhuma sugestão recebida neste aparelho.</p>
            : <ul className="market-list">{store.missingProductSuggestions?.map(item=><li key={item.id}>
              <div><strong>{item.productName}</strong><span>{item.region} · {new Date(item.createdAt).toLocaleDateString('pt-BR')}</span></div>
              <button className="secondary" type="button" onClick={()=>dismissSuggestion(item.id)}>Marcar como lida</button>
            </li>)}</ul>}

          <h3>Preços cadastrados ({store.prices?.length??0})</h3>
          {(store.prices??[]).length===0
            ? <p className="muted-text">Ainda não há preços cadastrados.</p>
            : <ul className="market-list">{newestPrices(store.prices??[]).map(item=><li key={item.id}>
              <div><strong>{item.productName} · {item.brand}</strong><span>{item.store} · {new Date(item.updatedAt).toLocaleString('pt-BR')}</span></div>
              <strong>{(item.priceCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong>
            </li>)}</ul>}
        </section>
      ):(
        <>
          <section className="card marketplace-card" aria-labelledby="offers-title">
            <div className="section-heading">
              <div><p className="eyebrow">Vitrine local</p><h2 id="offers-title">Preços e promoções</h2></div>
              <Tag aria-hidden="true"/>
            </div>
            <label className="check-label alert-setting">
              <input type="checkbox" checked={store.promotionAlerts??false} onChange={event=>setStore(previous=>({...previous,promotionAlerts:event.target.checked}))}/>
              Alertar quando houver promoção em produto acompanhado
            </label>
            {store.promotionAlerts&&(
              <div className="promotion-alerts" role="status">
                <Bell size={18}/>
                <div><strong>{alerts.length?`${alerts.length} promoção(ões) para acompanhar`:'Sem alertas de preço por enquanto'}</strong>
                  {alerts.map(item=><p key={item.id}>{item.productName}: {(item.priceCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} · {item.store}</p>)}
                </div>
              </div>
            )}
            <h3>Promoções ativas ({offers.length})</h3>
            {offers.length===0
              ? <p className="muted-text">Nenhuma promoção cadastrada localmente.</p>
              : <ul className="market-list">{offers.map(item=><li key={item.id}>
                <div><strong>{item.productName} · {item.brand}</strong><span>{item.store} · até {new Date(item.endsAt).toLocaleDateString('pt-BR')}</span></div>
                <strong>{(item.priceCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong>
              </li>)}</ul>}
            <h3>Últimos preços cadastrados</h3>
            {(store.prices??[]).length===0
              ? <p className="muted-text">O painel do lojista deste aparelho ainda não cadastrou preços.</p>
              : <ul className="market-list">{newestPrices(store.prices??[]).slice(0,10).map(item=><li key={item.id}>
                <div><strong>{item.productName} · {item.brand}</strong><span>{item.store}</span></div>
                <strong>{(item.priceCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong>
              </li>)}</ul>}
          </section>
          <section className="card missing-product-card">
            <p className="eyebrow">Ajude a abastecer a região</p>
            <h2>Não encontrou um produto?</h2>
            <form className="merchant-form" onSubmit={suggestProduct}>
              <label className="field">Produto que está faltando<input value={suggestionName} maxLength={100} onChange={event=>setSuggestionName(event.target.value)} required placeholder="Descreva o produto"/></label>
              <label className="field">Região<input value={region} maxLength={100} onChange={event=>setRegion(event.target.value)} placeholder="Bairro ou cidade"/></label>
              <button className="secondary" type="submit">Registrar sugestão</button>
            </form>
            <p className="muted-text">No protótipo, a sugestão só aparece no perfil de lojista deste aparelho.</p>
          </section>
        </>
      )}
    </>
  );
}
