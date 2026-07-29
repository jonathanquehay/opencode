import { describe, test, expect, spyOn, afterEach, beforeEach } from 'bun:test';
import { rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../../src/storage/settingsStorage';

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '..', '.test-config-gw');

let logSpy: ReturnType<typeof spyOn>;
let writeSpy: ReturnType<typeof spyOn>;
const origFetch = globalThis.fetch;

function mockFetch(data: unknown, ok = true) {
  globalThis.fetch = (() =>
    Promise.resolve(
      new Response(JSON.stringify(data), {
        status: ok ? 200 : 404,
        statusText: ok ? 'OK' : 'Not Found',
        headers: { 'Content-Type': 'application/json' },
      })
    )) as typeof fetch;
}

beforeEach(() => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  mkdirSync(TEST_CONFIG_DIR, { recursive: true });
  process.env.WEATHER_CLI_CONFIG_DIR = TEST_CONFIG_DIR;
  logSpy = spyOn(console, 'log').mockImplementation(() => {});
  writeSpy = spyOn(process.stdout, 'write').mockImplementation(() => true);
});

afterEach(() => {
  globalThis.fetch = origFetch;
  logSpy.mockRestore();
  writeSpy.mockRestore();
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
});

function makeRL() {
  return { question: () => Promise.resolve('') } as any;
}

function makeConfig(overrides?: Partial<Config>): Config {
  return {
    defaultCity: null,
    cities: [],
    unit: 'celsius',
    ...overrides,
  };
}

describe('handleDefaultCity', () => {
  test('shows weather for default city', async () => {
    mockFetch({
      current: { temperature_2m: 25 },
      current_units: { temperature_2m: '°C' },
    });
    const { handleDefaultCity } = await import('../../src/actions/getWeather');
    const config = makeConfig({
      defaultCity: 'Madrid',
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    await handleDefaultCity(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('Madrid') && m.includes('25') && m.includes('°C'))).toBe(true);
  });

  test('shows error when no default city', async () => {
    const { handleDefaultCity } = await import('../../src/actions/getWeather');
    const config = makeConfig({ defaultCity: null });

    await handleDefaultCity(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No hay ciudad default'))).toBe(true);
  });

  test('clears default when city not in config and geocoding fails', async () => {
    mockFetch({});
    const { handleDefaultCity } = await import('../../src/actions/getWeather');
    const config = makeConfig({
      defaultCity: 'Tokyo',
      cities: [],
    });

    await handleDefaultCity(config, makeRL());

    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const saved = loadConfig();
    expect(saved.defaultCity).toBeNull();
  });
});

describe('handleAllCities', () => {
  test('shows weather for all cities', async () => {
    mockFetch({
      current: { temperature_2m: 20 },
      current_units: { temperature_2m: '°C' },
    });
    const { handleAllCities } = await import('../../src/actions/getWeather');
    const config = makeConfig({
      cities: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 },
        { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 },
      ],
    });

    await handleAllCities(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    const weatherLines = calls.filter(m => m.includes('Madrid') || m.includes('Barcelona'));
    expect(weatherLines.length).toBeGreaterThanOrEqual(2);
  });

  test('shows error when no cities registered', async () => {
    const { handleAllCities } = await import('../../src/actions/getWeather');
    const config = makeConfig({ cities: [] });

    await handleAllCities(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No hay ciudades registradas'))).toBe(true);
  });
});
