import { useState, type FormEvent } from 'react';
import type { FamilyProfile } from '../types';

export function ProfileInterview({ onSave, onSkip }: {
  onSave: (profile: FamilyProfile) => void;
  onSkip: () => void;
}) {
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [babies, setBabies] = useState(0);
  const [pets, setPets] = useState(0);
  const [dietary, setDietary] = useState('sem-restricao');

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ adults, children, babies, pets, dietary });
  }

  return (
    <section className="card interview-card" aria-labelledby="profile-title">
      <p className="eyebrow">Personalize sua lista</p>
      <h2 id="profile-title">Quem faz parte da sua casa?</h2>
      <p>Uma breve entrevista ajuda a sugerir itens adequados. Você pode pular agora.</p>
      <form onSubmit={submit}>
        <div className="profile-grid">
          <label className="field">Adultos<input type="number" min="1" max="20" value={adults} onChange={event => setAdults(Number(event.target.value))} required /></label>
          <label className="field">Crianças<input type="number" min="0" max="20" value={children} onChange={event => setChildren(Number(event.target.value))} /></label>
          <label className="field">Bebês<input type="number" min="0" max="20" value={babies} onChange={event => setBabies(Number(event.target.value))} /></label>
          <label className="field">Pets<input type="number" min="0" max="20" value={pets} onChange={event => setPets(Number(event.target.value))} /></label>
        </div>
        <label className="field">Preferência alimentar
          <select value={dietary} onChange={event => setDietary(event.target.value)}>
            <option value="sem-restricao">Sem restrição específica</option>
            <option value="vegetariana">Vegetariana</option>
            <option value="vegana">Vegana</option>
          </select>
        </label>
        <div className="interview-actions">
          <button className="heart-primary" type="submit">Criar pré-lista personalizada</button>
          <button className="secondary" type="button" onClick={onSkip}>Pular por agora</button>
        </div>
      </form>
    </section>
  );
}
