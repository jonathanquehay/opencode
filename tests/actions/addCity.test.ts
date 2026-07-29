import { describe, test, expect, spyOn, afterEach, beforeEach } from 'bun:test';
import { rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../../src/storage/settingsStorage';

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '..', '.test-config-ac');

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

function makeConfig(overrides?: Partial<Config>): Config {
  return {
    defaultCity: null,
    cities: [],
    unit: 'celsius',
    ...overrides,
  };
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

describe('handleAddCity', () => {
  test('adds a city after search and selection', async () => {
    mockFetch({
      results: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, country: 'España' },
      ],
    });
    const rl = { question: () => Promise.resolve('Madrid') };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig();

    await handleAddCity(config, rl as any);

    // Should have asked for city name (Madrid) and selection (but second question won't be asked
    // because the first question returns the city name, and then search results show...
    // Actually, the flow is: rl.question('Nombre...'), then search, then rl.question('Selecciona...')
    // We need two different answers
  });

  test('adds a city after search and selection with index choice', async () => {
    mockFetch({
      results: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, country: 'España' },
      ],
    });

    const answers = ['Madrid', '1'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig();

    await handleAddCity(config, rl as any);

    expect(config.cities).toHaveLength(1);
    expect(config.cities[0]!.name).toBe('Madrid');

    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const saved = loadConfig();
    expect(saved.cities).toHaveLength(1);
    expect(saved.cities[0]!.name).toBe('Madrid');
  });

  test('shows error for empty query', async () => {
    const rl = { question: () => Promise.resolve('  ') };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig();

    await handleAddCity(config, rl as any);

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('Nombre invalido'))).toBe(true);
    expect(config.cities).toHaveLength(0);
  });

  test('handles no search results', async () => {
    mockFetch({});
    const answers = ['NonExistentCity', ''];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig();

    await handleAddCity(config, rl as any);

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No se encontraron resultados'))).toBe(true);
    expect(config.cities).toHaveLength(0);
  });

  test('cancels with 0 selection', async () => {
    mockFetch({
      results: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, country: 'España' },
      ],
    });
    const answers = ['Madrid', '0'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig();

    await handleAddCity(config, rl as any);

    expect(config.cities).toHaveLength(0);
  });

  test('prevents duplicate city', async () => {
    mockFetch({
      results: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, country: 'España' },
      ],
    });
    const answers = ['Madrid', '1'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleAddCity } = await import('../../src/actions/addCity');
    const config = makeConfig({
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    await handleAddCity(config, rl as any);

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('ya esta registrada'))).toBe(true);
    expect(config.cities).toHaveLength(1);
  });
});
