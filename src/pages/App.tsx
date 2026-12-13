import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useShopping } from '../hooks/useShopping';
import { ProductForm } from '../components/ProductForm';
import { UpdateNotice } from '../components/UpdateNotice';
import { AppHeader } from '../components/AppHeader';
import { ProductCard } from '../components/ProductCard';
import { categories, type Product, type ShoppingList } from '../types';
import { formatMoney, total } from '../utils/money';

export default function App() {
  const { store, setStore, saveError, user, cloudStatus, signIn, signOutCloud } = useShopping();
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState<'todos' | 'pendentes' | 'comprados'>('todos');
  const [query, setQuery] = useState('');
  const active = store.lists.find(list => list.id === store.activeId) ?? store.lists[0];
  const bought = active.products.filter(product => product.bought).length;
  const sum = total(active.products);
  const visible = useMemo(() =>
    active.products.filter(product =>
      (filter === 'todos' || (filter === 'comprados' ? product.bought : !product.bought)) &&
      product.name.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
    ), [active, filter, query]);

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

      <section className="card account-card" aria-label="Conta e sincronizacao">
        <div>
          <p className="account-title">Conta e sincronização</p>
          <p className="account-status">{user ? `${user.email ?? 'Conta Google'} - ${cloudStatus}` : `Dados locais - ${cloudStatus}`}</p>
        </div>
        {user
          ? <button className="secondary" onClick={() => void signOutCloud()}>Sair</button>
          : <button className="secondary account-button" onClick={() => void signIn().catch(error => alert(error instanceof Error ? error.message : 'Não foi possível entrar'))}>Entrar com Google</button>}
      </section>

      {saveError && <p className="save-error" role="alert">Não foi possível salvar os dados neste dispositivo.</p>}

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
        ? <ProductForm initial={editing ?? undefined} onSave={save} onCancel={() => { setFormOpen(false); setEditing(null); }} />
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
                    onEdit={() => { setEditing(product); setFormOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onRemove={() => { if (confirm(`Excluir ${product.name}?`)) updateList(list => ({ ...list, products: list.products.filter(item => item.id !== product.id) })); }}
                  />
                ))}
              </div>
            </section>
          );
        })}

      {bought > 0 &&
        <button className="secondary clear-button" onClick={() => { if (confirm('Remover todos os produtos marcados como comprados?')) updateList(list => ({ ...list, products: list.products.filter(product => !product.bought) })); }}>
          Limpar produtos comprados
        </button>}

      <p className="footer-note">{user ? 'Suas listas são sincronizadas com sua conta Google.' : 'Entre com Google para sincronizar suas listas entre aparelhos.'}</p>
      <UpdateNotice />
    </main>
  );
}
