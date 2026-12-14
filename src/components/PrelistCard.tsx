import { Sparkles } from 'lucide-react';
import type { PrelistItem } from '../types';

export function PrelistCard({ items, updatedAt, onAdd, onRefresh, onEditProfile, addedIds }: {
  items: PrelistItem[];
  updatedAt?: string;
  onAdd: (item: PrelistItem) => void;
  onRefresh: () => void;
  onEditProfile: () => void;
  addedIds: Set<string>;
}) {
  return (
    <section className="card prelist-card" aria-labelledby="prelist-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Atualizada semanalmente</p>
          <h2 id="prelist-title">Pré-lista sugerida</h2>
        </div>
        <Sparkles aria-hidden="true" />
      </div>
      <p>Selecione os itens que deseja incluir na lista atual.</p>
      <p className="prelist-date">Última atualização: {updatedAt ? new Date(updatedAt).toLocaleDateString('pt-BR') : 'hoje'}</p>
      <ul className="prelist-grid">
        {items.slice(0, 8).map(item => (
          <li key={item.id}>
            <div><strong>{item.name}</strong><span>{item.quantity} {item.unit} · {item.reason}</span></div>
            <button className="secondary" type="button" disabled={addedIds.has(item.id)} onClick={() => onAdd(item)}>
              {addedIds.has(item.id) ? 'Adicionado' : 'Adicionar'}
            </button>
          </li>
        ))}
      </ul>
      <div className="prelist-actions">
        <button className="secondary" type="button" onClick={onRefresh}>Atualizar sugestões</button>
        <button className="secondary" type="button" onClick={onEditProfile}>Editar perfil da família</button>
      </div>
    </section>
  );
}
