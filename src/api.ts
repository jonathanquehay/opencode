export interface CityResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface WeatherResult {
  temperature: number;
  unit: string;
}

interface GeoApiResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
  }>;
}

interface ForecastApiResponse {
  current?: {
    temperature_2m: number;
  };
  current_units?: {
    temperature_2m: string;
  };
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

export async function getWeather(lat: number, lon: number, unit: string): Promise<WeatherResult> {
  const tempUnit = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error al obtener clima: ${res.statusText}`);
  const data = await res.json() as ForecastApiResponse;
  if (data.current === undefined || data.current_units === undefined) {
    throw new Error('No se pudo obtener el clima actual');
  }
  return {
    temperature: data.current.temperature_2m,
    unit: data.current_units.temperature_2m,
  };
}
