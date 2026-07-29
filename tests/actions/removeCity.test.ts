import { describe, test, expect, spyOn, afterEach, beforeEach } from 'bun:test';
import { rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../../src/storage/settingsStorage';

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '..', '.test-config-rm');

let logSpy: ReturnType<typeof spyOn>;
const origFetch = globalThis.fetch;

beforeEach(() => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  mkdirSync(TEST_CONFIG_DIR, { recursive: true });
  process.env.WEATHER_CLI_CONFIG_DIR = TEST_CONFIG_DIR;
  logSpy = spyOn(console, 'log').mockImplementation(() => {});
  globalThis.fetch = (() =>
    Promise.resolve(
      new Response(JSON.stringify({}), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = origFetch;
  logSpy.mockRestore();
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

describe('handleRemoveCity', () => {
  test('removes a city by index', async () => {
    const answers = ['1'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleRemoveCity } = await import('../../src/actions/removeCity');
    const config = makeConfig({
      cities: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 },
        { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 },
      ],
    });

    await handleRemoveCity(config, rl as any);

    expect(config.cities).toHaveLength(1);
    expect(config.cities[0]!.name).toBe('Barcelona');

    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const saved = loadConfig();
    expect(saved.cities).toHaveLength(1);
  });

  test('shows error when no cities', async () => {
    const rl = { question: () => Promise.resolve('') };
    const { handleRemoveCity } = await import('../../src/actions/removeCity');
    const config = makeConfig({ cities: [] });

    await handleRemoveCity(config, rl as any);

    const calls = logSpy.mock.calls.map(c => c[0] as string);
    expect(calls.some(m => m.includes('No hay ciudades registradas'))).toBe(true);
  });

  test('cancels with 0', async () => {
    const answers = ['0'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleRemoveCity } = await import('../../src/actions/removeCity');
    const config = makeConfig({
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    await handleRemoveCity(config, rl as any);

    expect(config.cities).toHaveLength(1);
  });

  test('clears defaultCity when removing default', async () => {
    const answers = ['1'];
    const rl = { question: () => Promise.resolve(answers.shift()!) };
    const { handleRemoveCity } = await import('../../src/actions/removeCity');
    const config = makeConfig({
      defaultCity: 'Madrid',
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
    });

    await handleRemoveCity(config, rl as any);

    expect(config.defaultCity).toBeNull();
    expect(config.cities).toHaveLength(0);

    const { loadConfig } = await import('../../src/storage/settingsStorage');
    const saved = loadConfig();
    expect(saved.defaultCity).toBeNull();
  });
});
