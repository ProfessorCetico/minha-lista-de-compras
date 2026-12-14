export type NearbyMarket = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
};

type OverpassElement = {
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: { name?: string; brand?: string };
};

function distanceInMeters(fromLat: number, fromLon: number, toLat: number, toLon: number) {
  const earthRadius = 6_371_000;
  const toRadians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = toRadians(toLat - fromLat);
  const longitudeDelta = toRadians(toLon - fromLon);
  const first = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(first));
}

export async function findNearbyMarkets(latitude: number, longitude: number): Promise<NearbyMarket[]> {
  const query = `[out:json][timeout:12];(node["shop"="supermarket"](around:5000,${latitude},${longitude});way["shop"="supermarket"](around:5000,${latitude},${longitude});relation["shop"="supermarket"](around:5000,${latitude},${longitude}););out center tags;`;
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: new URLSearchParams({ data: query })
  });
  if (!response.ok) throw new Error('Não foi possível consultar os mercados próximos agora.');

  const payload = await response.json() as { elements?: OverpassElement[] };
  if (!Array.isArray(payload.elements)) throw new Error('A consulta de mercados retornou uma resposta inválida.');

  return payload.elements
    .map(element => {
      const marketLatitude = element.lat ?? element.center?.lat;
      const marketLongitude = element.lon ?? element.center?.lon;
      if (marketLatitude === undefined || marketLongitude === undefined) return null;
      return {
        id: String(element.id),
        name: element.tags?.name || element.tags?.brand || 'Mercado próximo',
        latitude: marketLatitude,
        longitude: marketLongitude,
        distanceMeters: distanceInMeters(latitude, longitude, marketLatitude, marketLongitude)
      };
    })
    .filter((market): market is NearbyMarket => market !== null)
    .sort((first, second) => first.distanceMeters - second.distanceMeters)
    .slice(0, 10);
}
