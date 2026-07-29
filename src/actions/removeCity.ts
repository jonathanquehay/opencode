import type { Config } from '../storage/settingsStorage';
import type { Interface } from 'node:readline/promises';
import { saveConfig } from '../storage/settingsStorage';
import { showCities, showError, showSuccess } from '../presentation/output';

export async function handleRemoveCity(config: Config, rl: Interface): Promise<void> {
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
