import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { type Config, loadConfig, saveConfig } from './storage/settingsStorage';
import { showMenu } from './presentation/menu';
import { showError, showSuccess } from './presentation/output';
import { handleDefaultCity, handleAllCities } from './actions/getWeather';
import { handleAddCity } from './actions/addCity';
import { handleRemoveCity } from './actions/removeCity';
import { handleSetDefault } from './actions/setDefaultCity';
import { handleDefaultForecast, handleAllForecasts } from './actions/listCities';

export async function main() {
  const config = loadConfig();
  const rl = readline.createInterface({ input, output });
  let running = true;

  function handleToggleUnit(): void {
    config.unit = config.unit === 'celsius' ? 'fahrenheit' : 'celsius';
    saveConfig(config);
    const label = config.unit === 'celsius' ? '°C' : '°F';
    showSuccess(`Unidad cambiada a ${label}`);
  }

  while (running) {
    const unitLabel = config.unit === 'celsius' ? '°C' : '°F';
    showMenu(config.cities.length, unitLabel);

    let needsPause = true;
    const answer = await rl.question('  Selecciona una opcion: ');

    switch (answer) {
      case '1':
        await handleDefaultCity(config, rl);
        break;
      case '2':
        await handleAllCities(config, rl);
        break;
      case '3':
        await handleAddCity(config, rl);
        break;
      case '4':
        await handleRemoveCity(config, rl);
        break;
      case '5':
        await handleSetDefault(config, rl);
        break;
      case '6':
        await handleDefaultForecast(config, rl);
        break;
      case '7':
        await handleAllForecasts(config, rl);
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
