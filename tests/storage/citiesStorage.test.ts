import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../../src/storage/settingsStorage';

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '..', '.test-config-cities');

beforeEach(async () => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  mkdirSync(TEST_CONFIG_DIR, { recursive: true });
  process.env.WEATHER_CLI_CONFIG_DIR = TEST_CONFIG_DIR;
});

afterEach(() => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
});

function makeConfig(overrides?: Partial<Config>): Config {
  return {
    defaultCity: null,
    cities: [],
    unit: 'celsius',
    ...overrides,
  };
}

describe('addCity', () => {
  test('adds a city entry to config', async () => {
    const { addCity } = await import('../../src/storage/citiesStorage');
    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const config = makeConfig();

    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });

    expect(config.cities).toHaveLength(1);
    expect(config.cities[0]!.name).toBe('Madrid');

    const saved = loadConfig();
    expect(saved.cities).toHaveLength(1);
    expect(saved.cities[0]!.name).toBe('Madrid');
  });

  test('adds multiple cities', async () => {
    const { addCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();

    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });
    addCity(config, { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 });

    expect(config.cities).toHaveLength(2);
  });
});

describe('removeCity', () => {
  test('removes city by index', async () => {
    const { addCity, removeCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();
    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });
    addCity(config, { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 });

    const removed = removeCity(config, 0);

    expect(removed).toBeDefined();
    expect(removed!.name).toBe('Madrid');
    expect(config.cities).toHaveLength(1);
    expect(config.cities[0]!.name).toBe('Barcelona');
  });

  test('returns undefined for invalid index', async () => {
    const { removeCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();

    const result = removeCity(config, 0);
    expect(result).toBeUndefined();
  });

  test('clears defaultCity when removing the default city', async () => {
    const { addCity, removeCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig({ defaultCity: 'Madrid' });
    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });

    removeCity(config, 0);

    expect(config.defaultCity).toBeNull();
  });

  test('keeps defaultCity when removing a non-default city', async () => {
    const { addCity, removeCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig({ defaultCity: 'Madrid' });
    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });
    addCity(config, { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 });

    removeCity(config, 1);

    expect(config.defaultCity).toBe('Madrid');
  });
});

describe('setDefaultCity', () => {
  test('sets the default city name', async () => {
    const { setDefaultCity } = await import('../../src/storage/citiesStorage');
    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const config = makeConfig();

    setDefaultCity(config, 'Madrid');

    expect(config.defaultCity).toBe('Madrid');

    const saved = loadConfig();
    expect(saved.defaultCity).toBe('Madrid');
  });
});

describe('findCity', () => {
  test('finds a city by name', async () => {
    const { addCity, findCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();
    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });

    const found = findCity(config, 'Madrid');
    expect(found).toBeDefined();
    expect(found!.name).toBe('Madrid');
  });

  test('returns undefined for unknown city', async () => {
    const { findCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();

    const found = findCity(config, 'Tokyo');
    expect(found).toBeUndefined();
  });

  test('is case-sensitive', async () => {
    const { addCity, findCity } = await import('../../src/storage/citiesStorage');
    const config = makeConfig();
    addCity(config, { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 });

    const found = findCity(config, 'madrid');
    expect(found).toBeUndefined();
  });
});
