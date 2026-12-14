import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useShopping } from '../hooks/useShopping';
import { AppHeader } from '../components/AppHeader';
import { ProductCard } from '../components/ProductCard';
import { NearbyMarkets } from '../components/NearbyMarkets';
import { PrelistCard } from '../components/PrelistCard';
import { ProfileInterview } from '../components/ProfileInterview';
import { categories, type ConsumptionRecord, type FamilyProfile, type PrelistItem, type Product, type ShoppingList } from '../types';
import { formatMoney, total } from '../utils/money';
import { BRAND_NAME, BRAND_PROMOTION } from '../config/branding';
import { LICENSE_MODE, LICENSE_NOTICE } from '../config/license';
import { buildPrelist, isPrelistDue } from '../utils/prelist';

const LocalMarketplace=lazy(()=>import('../components/LocalMarketplace').then(module=>({default:module.LocalMarketplace})));
const ConsumerInsights=lazy(()=>import('../components/ConsumerInsights').then(module=>({default:module.ConsumerInsights})));
const ProductForm=lazy(()=>import('../components/ProductForm').then(module=>({default:module.ProductForm})));

export default function App() {
  const { store, setStore, saveError } = useShopping();
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState<'todos' | 'pendentes' | 'comprados'>('todos');
  const [query, setQuery] = useState('');
  const [showInterview, setShowInterview] = useState(!store.profile && !store.profilePromptDismissedAt);
  const [addedSuggestionIds, setAddedSuggestionIds] = useState<Set<string>>(new Set());
  const active = store.lists.find(list => list.id === store.activeId) ?? store.lists[0];
  const bought = active.products.filter(product => product.bought).length;
  const sum = total(active.products);
  const visible = useMemo(() =>
    active.products.filter(product =>
      (filter === 'todos' || (filter === 'comprados' ? product.bought : !product.bought)) &&
      product.name.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
    ), [active, filter, query]);

  useEffect(() => {
    if (isPrelistDue(store.prelistUpdatedAt)) {
      setStore(previous => ({
        ...previous,
        prelist: buildPrelist(previous.profile),
        prelistUpdatedAt: new Date().toISOString()
      }));
    }
  }, [store.prelistUpdatedAt, setStore]);

  function updateList(update: (list: ShoppingList) => ShoppingList) {
    setStore(previous => ({
      ...previous,
      lists: previous.lists.map(list => list.id === previous.activeId ? update(list) : list)
    }));
  }

  function save(product: Product) {
    updateList(list => ({
      ...list,
      products: list.products.some(item => item.id === product.id)
        ? list.products.map(item => item.id === product.id ? product : item)
        : [...list.products, product]
    }));
    setFormOpen(false);
    setEditing(null);
  }

  function recordConsumption(product:Product,quantity:number,daysUntilRepeat:number){
    const record:ConsumptionRecord={
      id:crypto.randomUUID(),
      productName:product.name,
      quantity,
      unit:product.unit,
      consumedAt:new Date().toISOString(),
      daysUntilRepeat
    };
    setStore(previous=>({...previous,consumptionHistory:[record,...(previous.consumptionHistory??[])]}));
  }

  function addList() {
    const name = prompt('Nome da nova lista:')?.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    setStore(previous => ({
      ...previous,
      activeId: id,
      lists: [...previous.lists, { id, name: name.slice(0, 80), products: [] }]
    }));
  }

  function renameList() {
    const name = prompt('Novo nome da lista:', active.name)?.trim();
    if (name) updateList(list => ({ ...list, name: name.slice(0, 80) }));
  }

  function saveProfile(profile: FamilyProfile) {
    setStore(previous => ({
      ...previous,
      profile,
      profilePromptDismissedAt: undefined,
      prelist: buildPrelist(profile),
      prelistUpdatedAt: new Date().toISOString()
    }));
    setShowInterview(false);
  }

  function skipInterview() {
    setStore(previous => ({ ...previous, profilePromptDismissedAt: new Date().toISOString() }));
    setShowInterview(false);
  }

  function refreshPrelist() {
    setStore(previous => ({
      ...previous,
      prelist: buildPrelist(previous.profile),
      prelistUpdatedAt: new Date().toISOString()
    }));
    setAddedSuggestionIds(new Set());
  }

  function addSuggestedItem(item: PrelistItem) {
    updateList(list => ({
      ...list,
      products: [...list.products, {
        id: crypto.randomUUID(),
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        priceCents: 0,
        category: item.category,
        bought: false
      }]
    }));
    setAddedSuggestionIds(previous => new Set(previous).add(item.id));
  }

  function removeList() {
    if (store.lists.length === 1) {
      alert('Mantenha pelo menos uma lista.');
      return;
    }
    if (confirm(`Excluir a lista "${active.name}" e seus produtos?`)) {
      setStore(previous => ({
        ...previous,
        activeId: previous.lists.find(list => list.id !== previous.activeId)!.id,
        lists: previous.lists.filter(list => list.id !== previous.activeId)
      }));
    }
  }

  return (
    <main className="app-shell">
      <AppHeader />

      {saveError && <p className="save-error" role="alert">Não foi possível salvar os dados neste dispositivo.</p>}
      <Suspense fallback={<p className="muted-text">Carregando perfis...</p>}>
        <LocalMarketplace store={store} setStore={setStore} products={active.products} />
      </Suspense>

      {store.role!=='merchant'&&<>
        {showInterview && <ProfileInterview onSave={saveProfile} onSkip={skipInterview} />}

        {!store.profile && !showInterview && (
          <section className="profile-reminder" role="status">
            <div>
              <strong>Personalize sua pré-lista</strong>
              <p>Responda a entrevista rápida quando quiser para receber sugestões da sua família.</p>
            </div>
            <button className="secondary" type="button" onClick={() => setShowInterview(true)}>Responder</button>
          </section>
        )}

        <section className="card account-card" aria-label="Armazenamento local">
          <div>
            <p className="account-title">Dados deste aparelho</p>
            <p className="account-status">Histórico salvo localmente no Android</p>
            <p className="license-status" data-license-mode={LICENSE_MODE}>{LICENSE_NOTICE}</p>
          </div>
        </section>

        <NearbyMarkets />

        {store.prelist && store.prelist.length > 0 && (
          <PrelistCard
            items={store.prelist}
            updatedAt={store.prelistUpdatedAt}
            onAdd={addSuggestedItem}
            onRefresh={refreshPrelist}
            onEditProfile={() => setShowInterview(true)}
            addedIds={addedSuggestionIds}
          />
        )}

        <section className="card list-card">
        <label className="field list-select">Lista atual
          <select value={active.id} onChange={event => setStore(previous => ({ ...previous, activeId: event.target.value }))}>
            {store.lists.map(list => <option key={list.id} value={list.id}>{list.name}</option>)}
          </select>
        </label>
        <div className="list-actions">
          <button className="secondary" onClick={addList}>+ Lista</button>
          <button className="secondary" onClick={renameList}>Renomear</button>
          <button className="secondary danger" onClick={removeList} aria-label="Excluir lista"><Trash2 size={18} /></button>
        </div>
        </section>

        <section className="summary-card">
        <div>
          <p>Total previsto</p>
          <strong>{formatMoney(sum)}</strong>
        </div>
        <div className="summary-counts">
          <span><b>{bought}</b> comprados</span>
          <span><b>{active.products.length - bought}</b> pendentes</span>
        </div>
        <div className="progress-track" aria-label="Progresso da compra">
          <div style={{ width: `${active.products.length ? 100 * bought / active.products.length : 0}%` }} />
        </div>
        </section>

        {formOpen
          ? <Suspense fallback={<p className="muted-text">Carregando formulário...</p>}><ProductForm initial={editing ?? undefined} onSave={save} onCancel={() => { setFormOpen(false); setEditing(null); }} /></Suspense>
          : <button className="heart-primary add-button" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={22} /> Adicionar produto</button>}

        <section className="card search-card">
        <label className="search-box">
          <Search size={20} />
          <input placeholder="Pesquisar produto" aria-label="Pesquisar produto" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <div className="filter-row">
          {(['todos', 'pendentes', 'comprados'] as const).map(item =>
            <button key={item} className={filter === item ? 'filter-active' : 'filter-button'} onClick={() => setFilter(item)}>
              {item[0].toUpperCase() + item.slice(1)}
            </button>)}
        </div>
        </section>

      {visible.length === 0
        ? <div className="card empty-state">Nenhum produto encontrado. Que tal adicionar um?</div>
        : categories.map(category => {
          const items = visible.filter(product => product.category === category);
          if (!items.length) return null;
          return (
            <section className="category-section" key={category}>
              <h2>{category}</h2>
              <div className="product-grid">
                {items.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onToggle={() => updateList(list => ({ ...list, products: list.products.map(item => item.id === product.id ? { ...item, bought: !item.bought } : item) }))}
                    onConsumed={(quantity,days)=>recordConsumption(product,quantity,days)}
                    onToggleWatch={()=>updateList(list=>({...list,products:list.products.map(item=>item.id===product.id?{...item,watchingPrice:!item.watchingPrice}:item)}))}
                    onEdit={() => { setEditing(product); setFormOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onRemove={() => { if (confirm(`Excluir ${product.name}?`)) updateList(list => ({ ...list, products: list.products.filter(item => item.id !== product.id) })); }}
                  />
                ))}
              </div>
            </section>
          );
        })}

        <Suspense fallback={<p className="muted-text">Carregando histórico de consumo...</p>}>
          <ConsumerInsights store={store} products={active.products}/>
        </Suspense>

        {bought > 0 &&
          <button className="secondary clear-button" onClick={() => { if (confirm('Remover todos os produtos marcados como comprados?')) updateList(list => ({ ...list, products: list.products.filter(product => !product.bought) })); }}>
            Limpar produtos comprados
          </button>}

        <details className="about-card">
          <summary>Conheça o {BRAND_NAME}</summary>
          <p>{BRAND_PROMOTION}</p>
        </details>

        <p className="footer-note">Suas listas ficam salvas somente neste aparelho.</p>
      </>}
    </main>
  );
}
