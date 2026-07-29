import type { WeatherResult, ForecastResult, ForecastDay } from '../types/Weather';

interface ForecastApiResponse {
  current?: {
    temperature_2m: number;
  };
  current_units?: {
    temperature_2m: string;
  };
}

interface DailyForecastApiResponse {
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  daily_units?: {
    temperature_2m_max: string;
  };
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

export async function getForecast(lat: number, lon: number, unit: string): Promise<ForecastResult> {
  const tempUnit = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min&temperature_unit=${tempUnit}&forecast_days=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error al obtener pronóstico: ${res.statusText}`);
  const data = await res.json() as DailyForecastApiResponse;
  if (!data.daily || !data.daily_units) {
    throw new Error('No se pudo obtener el pronóstico');
  }
  const days: ForecastDay[] = data.daily.time.map((date, i) => ({
    date,
    tempMax: data.daily!.temperature_2m_max[i]!,
    tempMin: data.daily!.temperature_2m_min[i]!,
  }));
  return {
    days,
    unit: data.daily_units.temperature_2m_max,
  };
}
