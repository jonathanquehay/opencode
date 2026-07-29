import type { Config } from '../storage/settingsStorage';
import type { Interface } from 'node:readline/promises';
import { searchCity } from '../api/geocoding';
import { getForecast } from '../api/weather';
import { showLoading, clearLoading, showError, showForecast } from '../presentation/output';

export async function getCoords(config: Config, cityName: string): Promise<{ lat: number; lon: number } | null> {
  const entry = config.cities.find(c => c.name === cityName);
  if (entry) {
    return { lat: entry.latitude, lon: entry.longitude };
  }
  showLoading('Buscando ciudad');
  try {
    const results = await searchCity(cityName);
    clearLoading();
    const first = results[0];
    if (!first) return null;
    return { lat: first.latitude, lon: first.longitude };
  } catch {
    clearLoading();
    return null;
  }
}

export async function handleDefaultForecast(config: Config, _rl: Interface): Promise<void> {
  if (!config.defaultCity) {
    showError('No hay ciudad default configurada');
    return;
  }
  const coords = await getCoords(config, config.defaultCity);
  if (!coords) {
    showError(`Ciudad "${config.defaultCity}" no encontrada`);
    return;
  }
  showLoading('Consultando pronóstico');
  try {
    const forecast = await getForecast(coords.lat, coords.lon, config.unit);
    clearLoading();
    showForecast(config.defaultCity, forecast.days, forecast.unit);
  } catch (e) {
    clearLoading();
    showError(`Error al obtener pronóstico: ${e instanceof Error ? e.message : 'desconocido'}`);
  }
}

export async function handleAllForecasts(config: Config, _rl: Interface): Promise<void> {
  if (config.cities.length === 0) {
    showError('No hay ciudades registradas');
    return;
  }
  for (const entry of config.cities) {
    showLoading(`Consultando pronóstico de ${entry.name}`);
    try {
      const forecast = await getForecast(entry.latitude, entry.longitude, config.unit);
      clearLoading();
      showForecast(entry.name, forecast.days, forecast.unit);
    } catch (e) {
      clearLoading();
      showError(`Error con "${entry.name}": ${e instanceof Error ? e.message : 'desconocido'}`);
    }
  }
}
