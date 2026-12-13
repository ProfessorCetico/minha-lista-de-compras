export function AppHeader() {
  return (
    <header className="app-header">
      <img src={`${import.meta.env.BASE_URL}icone.png`} alt="Gatinho mascote com sacola de compras" className="mascot" />
      <div>
        <p className="header-kicker">Organize com carinho</p>
        <h1>Minha Lista de Compras</h1>
      </div>
    </header>
  );
}
