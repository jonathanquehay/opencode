import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export interface CityEntry {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Config {
  defaultCity: string | null;
  cities: CityEntry[];
  unit: 'celsius' | 'fahrenheit';
}

const CONFIG_PATH = 'weather-config.json';

export function loadConfig(): Config {
  if (!existsSync(CONFIG_PATH)) {
    return { defaultCity: null, cities: [], unit: 'celsius' };
  }
  const raw = readFileSync(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw) as Config;
}

export function saveConfig(config: Config): void {
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}
