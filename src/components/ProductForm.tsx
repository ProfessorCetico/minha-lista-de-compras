import { useState, type ChangeEvent, type FormEvent } from 'react';
import { categories, units, type Category, type PriceOption, type Product, type Unit } from '../types';
import { parseMoney } from '../utils/money';
import { compressProductPhoto } from '../utils/photo';

export function ProductForm({ initial, onSave, onCancel }: {
  initial?: Product;
  onSave: (product: Product) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? 'unidade');
  const [price, setPrice] = useState(initial ? (initial.priceCents / 100).toFixed(2).replace('.', ',') : '0,00');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'Mercearia');
  const [photo, setPhoto] = useState(initial?.photo);
  const [priceOptions, setPriceOptions] = useState(() => Array.from({ length: 3 }, (_, index) => {
    const option = initial?.priceOptions?.[index];
    return {
      brand: option?.brand ?? '',
      store: option?.store ?? '',
      price: option ? (option.priceCents / 100).toFixed(2).replace('.', ',') : ''
    };
  }));
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    setError('');
    try {
      setPhoto(await compressProductPhoto(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Nao foi possivel carregar a imagem.');
    } finally {
      setProcessing(false);
      event.target.value = '';
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsedQuantity = Number(quantity.replace(',', '.'));
    const cents = parseMoney(price);
    if (!name.trim() || name.trim().length > 100 || !Number.isFinite(parsedQuantity) || parsedQuantity <= 0 || parsedQuantity > 100000 || cents === null) {
      setError('Confira nome, quantidade e preco. Use virgula para centavos.');
      return;
    }
    const filledOptions = priceOptions.filter(option => option.brand.trim() || option.store.trim() || option.price.trim());
    const invalidOption = filledOptions.some(option => !option.brand.trim() || !option.store.trim() || parseMoney(option.price) === null);
    if (invalidOption) {
      setError('Complete marca, mercado e preco em cada comparacao.');
      return;
    }
    const options: PriceOption[] = filledOptions.map(option => ({
      id: crypto.randomUUID(),
      brand: option.brand.trim(),
      store: option.store.trim(),
      priceCents: parseMoney(option.price)!
    }));
    const lowestPrice = options.length ? Math.min(...options.map(option => option.priceCents)) : cents;
    onSave({
      id: initial?.id ?? crypto.randomUUID(),
      name: name.trim(),
      quantity: parsedQuantity,
      unit,
      priceCents: lowestPrice,
      category,
      bought: initial?.bought ?? false,
      photo,
      priceOptions: options.length ? options : undefined
    });
  }

  return (
    <form onSubmit={submit} className="card form-card space-y-3">
      <h2 className="text-xl font-black text-lilac-dark">{initial ? 'Editar produto' : 'Adicionar produto'}</h2>
      <div className="photo-field">
        {photo
          ? <img src={photo} alt="Previa do produto" className="photo-preview" />
          : <div className="photo-placeholder" aria-hidden="true"><ShoppingIcon /></div>}
        <div className="photo-actions">
          <label className="secondary photo-button">
            {processing ? 'Processando...' : 'Escolher foto'}
            <input type="file" accept="image/*" onChange={choosePhoto} disabled={processing} />
          </label>
          {photo && <button type="button" className="secondary danger" onClick={() => setPhoto(undefined)}>Remover</button>}
        </div>
      </div>
      <label className="field">Nome
        <input autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} placeholder="Ex.: Arroz" required />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field">Quantidade
          <input type="text" inputMode="decimal" value={quantity} onChange={event => setQuantity(event.target.value)} required />
        </label>
        <label className="field">Unidade
          <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>{units.map(item => <option key={item}>{item}</option>)}</select>
        </label>
      </div>
      <label className="field">Preco unitario (R$)
        <input inputMode="decimal" value={price} onChange={event => setPrice(event.target.value)} placeholder="0,00" required />
      </label>
      <fieldset className="price-options">
        <legend>Comparar marca e mercado</legend>
        <p>Preencha até três opções quando possível. O menor preço será usado no total.</p>
        {priceOptions.map((option, index) => (
          <div className="price-option-row" key={index}>
            <label className="field">Marca<input value={option.brand} maxLength={60} placeholder={`Opção ${index + 1}`} onChange={event => setPriceOptions(previous => previous.map((item, itemIndex) => itemIndex === index ? { ...item, brand: event.target.value } : item))} /></label>
            <label className="field">Mercado<input value={option.store} maxLength={60} placeholder="Nome do mercado" onChange={event => setPriceOptions(previous => previous.map((item, itemIndex) => itemIndex === index ? { ...item, store: event.target.value } : item))} /></label>
            <label className="field">Preço (R$)<input inputMode="decimal" value={option.price} placeholder="0,00" onChange={event => setPriceOptions(previous => previous.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item))} /></label>
          </div>
        ))}
      </fieldset>
      <label className="field">Categoria
        <select value={category} onChange={event => setCategory(event.target.value as Category)}>{categories.map(item => <option key={item}>{item}</option>)}</select>
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button className="heart-primary flex-1">Salvar</button>
        <button type="button" onClick={onCancel} className="secondary">Cancelar</button>
      </div>
    </form>
  );
}

function ShoppingIcon() {
  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
      <path d="M14 24h36l-4 29H18z" fill="#60A5FA" />
      <path d="M22 25c0-14 20-14 20 0" fill="none" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 35h12M32 29v12" stroke="white" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
