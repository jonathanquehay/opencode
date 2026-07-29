import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';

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

function getConfigDir(): string {
  if (process.env.WEATHER_CLI_CONFIG_DIR) {
    return process.env.WEATHER_CLI_CONFIG_DIR;
  }
  const base = platform() === 'win32'
    ? join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'))
    : join(homedir(), '.config');
  return join(base, 'weather-cli');
}

function getConfigPath(): string {
  return join(getConfigDir(), 'config.json');
}

export function loadConfig(): Config {
  const path = getConfigPath();
  try {
    const raw = readFileSync(path, 'utf-8');
    return JSON.parse(raw) as Config;
  } catch {
    return { defaultCity: null, cities: [], unit: 'celsius' };
  }
}

export function saveConfig(config: Config): void {
  const dir = getConfigDir();
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(getConfigPath(), JSON.stringify(config, null, 2));
}