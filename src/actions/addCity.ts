import type { Config } from '../storage/settingsStorage';
import type { Interface } from 'node:readline/promises';
import { saveConfig } from '../storage/settingsStorage';
import { searchCity } from '../api/geocoding';
import { showLoading, clearLoading, showError, showSuccess } from '../presentation/output';

export async function handleAddCity(config: Config, rl: Interface): Promise<void> {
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
