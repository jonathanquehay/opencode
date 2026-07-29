import type { CityEntry } from '../types/City';
import type { Config } from './settingsStorage';
import { saveConfig } from './settingsStorage';

export function addCity(config: Config, entry: CityEntry): void {
  config.cities.push(entry);
  saveConfig(config);
}

export function removeCity(config: Config, index: number): CityEntry | undefined {
  const entry = config.cities[index];
  if (!entry) return undefined;
  config.cities.splice(index, 1);
  if (config.defaultCity === entry.name) {
    config.defaultCity = null;
  }
  saveConfig(config);
  return entry;
}

export function setDefaultCity(config: Config, name: string): void {
  config.defaultCity = name;
  saveConfig(config);
}

export function findCity(config: Config, name: string): CityEntry | undefined {
  return config.cities.find(c => c.name === name);
}
