import { describe, test, expect, spyOn, afterEach, beforeEach } from 'bun:test';
import { rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../../src/storage/settingsStorage';

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '..', '.test-config-lc');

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

function makeConfig(overrides?: Partial<Config>): Config {
  return {
    defaultCity: null,
    cities: [],
    unit: 'celsius',
    ...overrides,
  };
}

function makeRL() {
  return { question: () => Promise.resolve('') } as any;
}

describe('getCoords', () => {
  test('returns coords from config cache when city exists', async () => {
    const { getCoords } = await import('../../src/actions/listCities');
    const config = makeConfig({
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    const result = await getCoords(config, 'Madrid');
    expect(result).toEqual({ lat: 40.4168, lon: -3.7038 });
  });

  test('searches API when city not in config', async () => {
    mockFetch({
      results: [
        { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japón' },
      ],
    });
    const { getCoords } = await import('../../src/actions/listCities');
    const config = makeConfig();

    const result = await getCoords(config, 'Tokyo');
    expect(result).toEqual({ lat: 35.6762, lon: 139.6503 });
  });

  test('returns null when city not found anywhere', async () => {
    mockFetch({});
    const { getCoords } = await import('../../src/actions/listCities');
    const config = makeConfig();

    const result = await getCoords(config, 'NonExistent');
    expect(result).toBeNull();
  });
});

describe('handleDefaultForecast', () => {
  test('shows forecast for default city', async () => {
    mockFetch({
      daily: {
        time: ['2026-07-29', '2026-07-30', '2026-07-31', '2026-08-01', '2026-08-02'],
        temperature_2m_max: [32, 31, 29, 28, 30],
        temperature_2m_min: [18, 17, 16, 15, 17],
      },
      daily_units: { temperature_2m_max: '°C' },
    });
    const { handleDefaultForecast } = await import('../../src/actions/listCities');
    const config = makeConfig({
      defaultCity: 'Madrid',
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    await handleDefaultForecast(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('Madrid'))).toBe(true);
    expect(calls.some(m => m.includes('32') && m.includes('18'))).toBe(true);
  });

  test('shows error when no default city', async () => {
    const { handleDefaultForecast } = await import('../../src/actions/listCities');
    const config = makeConfig({ defaultCity: null });

    await handleDefaultForecast(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No hay ciudad default'))).toBe(true);
  });

  test('shows error when default city not found', async () => {
    mockFetch({});
    const { handleDefaultForecast } = await import('../../src/actions/listCities');
    const config = makeConfig({ defaultCity: 'Tokyo', cities: [] });

    await handleDefaultForecast(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('no encontrada'))).toBe(true);
  });
});

describe('handleAllForecasts', () => {
  test('shows forecasts for all cities', async () => {
    mockFetch({
      daily: {
        time: ['2026-07-29', '2026-07-30', '2026-07-31', '2026-08-01', '2026-08-02'],
        temperature_2m_max: [30, 29, 28, 27, 26],
        temperature_2m_min: [16, 15, 14, 13, 12],
      },
      daily_units: { temperature_2m_max: '°C' },
    });
    const { handleAllForecasts } = await import('../../src/actions/listCities');
    const config = makeConfig({
      cities: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 },
        { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 },
      ],
    });

    await handleAllForecasts(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('Madrid'))).toBe(true);
    expect(calls.some(m => m.includes('Barcelona'))).toBe(true);
  });

  test('shows error when no cities', async () => {
    const { handleAllForecasts } = await import('../../src/actions/listCities');
    const config = makeConfig({ cities: [] });

    await handleAllForecasts(config, makeRL());

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No hay ciudades registradas'))).toBe(true);
  });
});
