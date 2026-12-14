import { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { Geolocation } from '@capacitor/geolocation';
import { findNearbyMarkets, type NearbyMarket } from '../services/nearbyMarkets';

export function NearbyMarkets() {
  const [markets, setMarkets] = useState<NearbyMarket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function locate() {
    setLoading(true);
    setError('');
    try {
      const permission = await Geolocation.requestPermissions();
      if (permission.location !== 'granted') {
        setError('A localização foi negada. Autorize o acesso nas configurações do Android.');
        return;
      }
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 300_000
      });
      setMarkets(await findNearbyMarkets(position.coords.latitude, position.coords.longitude));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível obter sua localização.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card nearby-card" aria-labelledby="nearby-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Planeje sua rota</p>
          <h2 id="nearby-title">Mercados próximos</h2>
        </div>
        <MapPin aria-hidden="true" />
      </div>
      <p>Use sua localização apenas para encontrar supermercados em um raio de 5 km.</p>
      <button className="secondary location-button" type="button" onClick={locate} disabled={loading}>
        <Navigation size={18} /> {loading ? 'Localizando...' : 'Encontrar mercados próximos'}
      </button>
      {error && <p className="save-error" role="alert">{error}</p>}
      {markets.length > 0 && (
        <ul className="market-list">
          {markets.map(market => (
            <li key={market.id}>
              <div>
                <strong>{market.name}</strong>
                <span>{market.distanceMeters < 1000
                  ? `${Math.round(market.distanceMeters)} m`
                  : `${(market.distanceMeters / 1000).toFixed(1)} km`}</span>
              </div>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${market.latitude},${market.longitude}`} target="_blank" rel="noreferrer">Ver rota</a>
            </li>
          ))}
        </ul>
      )}
      {!loading && !error && markets.length === 0 && <p className="muted-text">Nenhuma busca realizada ainda.</p>}
    </section>
  );
}
