import type { Config } from '../storage/settingsStorage';
import type { Interface } from 'node:readline/promises';
import { saveConfig } from '../storage/settingsStorage';
import { getWeather } from '../api/weather';
import { getCoords } from './listCities';
import { showLoading, clearLoading, showWeather, showError } from '../presentation/output';

export async function handleDefaultCity(config: Config, _rl: Interface): Promise<void> {
  if (!config.defaultCity) {
    showError('No hay ciudad default configurada');
    return;
  }
  const coords = await getCoords(config, config.defaultCity);
  if (!coords) {
    showError(`Ciudad "${config.defaultCity}" no encontrada`);
    config.defaultCity = null;
    saveConfig(config);
    return;
  }
  showLoading('Consultando clima');
  try {
    const weather = await getWeather(coords.lat, coords.lon, config.unit);
    clearLoading();
    showWeather(config.defaultCity, weather.temperature, weather.unit);
  } catch (e) {
    clearLoading();
    showError(`Error al obtener clima: ${e instanceof Error ? e.message : 'desconocido'}`);
  }
}

export async function handleAllCities(config: Config, _rl: Interface): Promise<void> {
  if (config.cities.length === 0) {
    showError('No hay ciudades registradas');
    return;
  }
  for (const entry of config.cities) {
    showLoading(`Consultando clima de ${entry.name}`);
    try {
      const weather = await getWeather(entry.latitude, entry.longitude, config.unit);
      clearLoading();
      showWeather(entry.name, weather.temperature, weather.unit);
    } catch (e) {
      clearLoading();
      showError(`Error con "${entry.name}": ${e instanceof Error ? e.message : 'desconocido'}`);
    }
  }
}
