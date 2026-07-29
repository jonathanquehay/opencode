import type { CityResult } from '../types/City';

interface GeoApiResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
  }>;
}

export async function searchCity(query: string): Promise<CityResult[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error al buscar ciudad: ${res.statusText}`);
  const data = await res.json() as GeoApiResponse;
  if (!data.results) return [];
  return data.results.map(r => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
  }));
}
