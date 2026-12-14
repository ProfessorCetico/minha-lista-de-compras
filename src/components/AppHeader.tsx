import { BRAND_NAME, BRAND_SLOGAN } from '../config/branding';

export function AppHeader() {
  return (
    <header className="app-header">
      <img
        src={`${import.meta.env.BASE_URL}favicon.png`}
        alt="Gatinho mascote com sacola de compras"
        className="mascot"
        onError={event => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = `${import.meta.env.BASE_URL}icon-192.png`;
        }}
      />
      <div>
        <h1>{BRAND_NAME}</h1>
        <p className="header-slogan">{BRAND_SLOGAN}</p>
      </div>
    </header>
  );
}
