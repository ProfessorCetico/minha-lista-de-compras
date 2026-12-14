import { useState,type FormEvent } from 'react';
import { Bell, Pencil, Trash2 } from 'lucide-react';
import type { Product } from '../types';
import { formatMoney, subtotal } from '../utils/money';

export function ProductCard({ product, onToggle, onEdit, onRemove, onConsumed, onToggleWatch }: {
  product: Product;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onConsumed: (quantity:number,daysUntilRepeat:number) => void;
  onToggleWatch: () => void;
}) {
  const [consumptionFormOpen,setConsumptionFormOpen]=useState(false);
  const [consumedQuantity,setConsumedQuantity]=useState(String(product.quantity));
  const [daysUntilRepeat,setDaysUntilRepeat]=useState('7');
  const [consumptionError,setConsumptionError]=useState('');
  const lowestOption = product.priceOptions?.reduce((lowest, option) =>
    option.priceCents < lowest.priceCents ? option : lowest
  );

  function submitConsumption(event:FormEvent){
    event.preventDefault();
    const quantity=Number(consumedQuantity.replace(',','.'));
    const days=Number(daysUntilRepeat);
    if(!Number.isFinite(quantity)||quantity<=0||!Number.isInteger(days)||days<1||days>365){
      setConsumptionError('Informe uma quantidade e um intervalo entre 1 e 365 dias.');
      return;
    }
    onConsumed(quantity,days);
    setConsumptionFormOpen(false);
    setConsumptionError('');
  }

  return (
    <article className={`product-card ${product.bought ? 'product-bought' : ''}`}>
      <button
        type="button"
        className={`product-check ${product.bought ? 'checked' : ''}`}
        aria-label={product.bought ? `Desmarcar ${product.name}` : `Marcar ${product.name} como comprado`}
        aria-pressed={product.bought}
        onClick={onToggle}
      >
        {product.bought ? '✓' : ''}
      </button>
      {product.photo
        ? <img className="product-photo" src={product.photo} alt={product.name} />
        : <div className="product-photo product-photo-placeholder" aria-hidden="true"><ShoppingBag /></div>}
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <p className={`product-name ${product.bought ? 'bought-name' : ''}`}>{product.name}</p>
        <p className="product-detail">{product.quantity} {product.unit} × {formatMoney(product.priceCents)}</p>
        {lowestOption && <p className="product-comparison">Melhor: {lowestOption.brand} · {lowestOption.store} · {formatMoney(lowestOption.priceCents)}</p>}
        <p className="product-subtotal">{formatMoney(subtotal(product))}</p>
      </div>
      <div className="product-actions">
        <button
          type="button"
          className={`iconbtn ${product.watchingPrice?'watch-active':''}`}
          aria-label={product.watchingPrice?`Parar de acompanhar ${product.name}`:`Acompanhar preço de ${product.name}`}
          aria-pressed={product.watchingPrice??false}
          onClick={onToggleWatch}
        ><Bell size={18}/></button>
        <button className="iconbtn" aria-label={`Editar ${product.name}`} onClick={onEdit}><Pencil size={18} /></button>
        <button className="iconbtn danger" aria-label={`Excluir ${product.name}`} onClick={onRemove}><Trash2 size={18} /></button>
      </div>
      <button className="secondary consumption-toggle" type="button" onClick={()=>setConsumptionFormOpen(open=>!open)}>
        {consumptionFormOpen?'Fechar':'Registrar consumo'}
      </button>
      {consumptionFormOpen&&<form className="consumption-form" onSubmit={submitConsumption}>
        <label className="field">Quantidade consumida
          <input value={consumedQuantity} inputMode="decimal" onChange={event=>setConsumedQuantity(event.target.value)} required/>
        </label>
        <label className="field">Repor em (dias)
          <input type="number" min="1" max="365" value={daysUntilRepeat} onChange={event=>setDaysUntilRepeat(event.target.value)} required/>
        </label>
        {consumptionError&&<p role="alert" className="consumption-error">{consumptionError}</p>}
        <button className="heart-primary" type="submit">Salvar consumo</button>
      </form>}
      <Paw className="card-paw" />
    </article>
  );
}

function ShoppingBag() {
  return (
    <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <path d="M14 24h36l-4 29H18z" fill="#60A5FA" />
      <path d="M22 25c0-14 20-14 20 0" fill="none" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
      <circle cx="25" cy="34" r="4" fill="#FCE7F3" /><circle cx="39" cy="34" r="4" fill="#FCE7F3" />
    </svg>
  );
}

function Paw({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="38" r="14" fill="currentColor" />
      <circle cx="12" cy="20" r="7" fill="currentColor" />
      <circle cx="27" cy="12" r="7" fill="currentColor" />
      <circle cx="43" cy="15" r="7" fill="currentColor" />
      <circle cx="52" cy="27" r="7" fill="currentColor" />
    </svg>
  );
}
