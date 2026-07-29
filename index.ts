import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { type Config, loadConfig, saveConfig } from './src/config';
import { searchCity, getWeather, getForecast } from './src/api';
import { showMenu, showWeather, showError, showSuccess, showCities, showLoading, clearLoading, showForecast } from './src/ui';

async function getCoords(config: Config, cityName: string): Promise<{ lat: number; lon: number } | null> {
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

async function main() {
  const config = loadConfig();
  const rl = readline.createInterface({ input, output });
  let running = true;

  async function handleDefaultCity(): Promise<void> {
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

  async function handleAllCities(): Promise<void> {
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

  async function handleAddCity(): Promise<void> {
    const query = await rl.question('  Nombre de la ciudad: ');
    if (!query.trim()) {
      showError('Nombre invalido');
      return;
    }
    showLoading('Buscando ciudades');
    try {
      const results = await searchCity(query.trim());
      clearLoading();
      if (results.length === 0) {
        showError('No se encontraron resultados');
        return;
      }
      console.log('\n  Resultados:');
      results.forEach((city, i) => {
        console.log(`  ${i + 1}. ${city.name}${city.country ? `, ${city.country}` : ''}`);
      });
      const sel = await rl.question('  Selecciona una (0 para cancelar): ');
      const idx = parseInt(sel, 10) - 1;
      if (idx < 0 || idx >= results.length) {
        showSuccess('Cancelado');
        return;
      }
      const selected = results[idx];
      if (!selected) {
        showError('Seleccion invalida');
        return;
      }
      if (config.cities.some(c => c.name === selected.name)) {
        showError(`"${selected.name}" ya esta registrada`);
        return;
      }
      config.cities.push({
        name: selected.name,
        latitude: selected.latitude,
        longitude: selected.longitude,
      });
      saveConfig(config);
      showSuccess(`"${selected.name}" agregada correctamente`);
    } catch (e) {
      clearLoading();
      showError(`Error: ${e instanceof Error ? e.message : 'desconocido'}`);
    }
  }

  async function handleRemoveCity(): Promise<void> {
    if (config.cities.length === 0) {
      showError('No hay ciudades registradas');
      return;
    }
    showCities(config.cities, config.defaultCity);
    const sel = await rl.question('  Selecciona una para eliminar (0 para cancelar): ');
    const idx = parseInt(sel, 10) - 1;
    if (idx < 0 || idx >= config.cities.length) {
      showSuccess('Cancelado');
      return;
    }
    const entry = config.cities[idx];
    if (!entry) {
      showError('Seleccion invalida');
      return;
    }
    config.cities.splice(idx, 1);
    if (config.defaultCity === entry.name) {
      config.defaultCity = null;
    }
    saveConfig(config);
    showSuccess(`"${entry.name}" eliminada correctamente`);
  }

  async function handleSetDefault(): Promise<void> {
    if (config.cities.length === 0) {
      showError('No hay ciudades registradas. Agrega una primero.');
      return;
    }
    showCities(config.cities, config.defaultCity);
    const sel = await rl.question('  Selecciona una como default (0 para cancelar): ');
    const idx = parseInt(sel, 10) - 1;
    if (idx < 0 || idx >= config.cities.length) {
      showSuccess('Cancelado');
      return;
    }
    const entry = config.cities[idx];
    if (!entry) {
      showError('Seleccion invalida');
      return;
    }
    config.defaultCity = entry.name;
    saveConfig(config);
    showSuccess(`"${entry.name}" es ahora la ciudad default`);
  }

  function handleToggleUnit(): void {
    config.unit = config.unit === 'celsius' ? 'fahrenheit' : 'celsius';
    saveConfig(config);
    const label = config.unit === 'celsius' ? '°C' : '°F';
    showSuccess(`Unidad cambiada a ${label}`);
  }

  async function handleDefaultForecast(): Promise<void> {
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

  async function handleAllForecasts(): Promise<void> {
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

  while (running) {
    const unitLabel = config.unit === 'celsius' ? '°C' : '°F';
    showMenu(config.cities.length, unitLabel);

    let needsPause = true;
    const answer = await rl.question('  Selecciona una opcion: ');

    switch (answer) {
      case '1':
        await handleDefaultCity();
        break;
      case '2':
        await handleAllCities();
        break;
      case '3':
        await handleAddCity();
        break;
      case '4':
        await handleRemoveCity();
        break;
      case '5':
        await handleSetDefault();
        break;
      case '6':
        await handleDefaultForecast();
        break;
      case '7':
        await handleAllForecasts();
        break;
      case '8':
        handleToggleUnit();
        break;
      case '9':
        running = false;
        break;
      default:
        showError('Opcion invalida');
        needsPause = false;
        break;
    }

    if (running && needsPause) {
      await rl.question('\n  Presiona Enter para continuar...');
    }
  }

  rl.close();
}

main().catch(console.error);