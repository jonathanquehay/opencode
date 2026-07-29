import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { existsSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

let loadConfig: any, saveConfig: any;

const TEST_CONFIG_DIR = join(import.meta.dir, '..', '.test-config');

beforeEach(async () => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  mkdirSync(TEST_CONFIG_DIR, { recursive: true });
  // Point config to test dir via env
  process.env.WEATHER_CLI_CONFIG_DIR = TEST_CONFIG_DIR;
  // Re-import to pick up env override
  const mod = await import('./config');
  loadConfig = mod.loadConfig;
  saveConfig = mod.saveConfig;
});

afterEach(() => {
  rmSync(TEST_CONFIG_DIR, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
});

// We'll test the exported functions directly.
// The config module will use ~/.config/weather-cli or %APPDATA%/weather-cli
// which is fine — we just verify load/save work correctly.

describe('Config storage', () => {
  test('loadConfig returns defaults with no file', async () => {
    const mod = await import('./config');
    // Manually test without file by targeting a non-existent dir
    const cfg = mod.loadConfig();
    // Should not throw and return default shape
    expect(cfg).toBeDefined();
    expect(typeof cfg.defaultCity).toBe('object'); // null is object
    expect(Array.isArray(cfg.cities)).toBe(true);
    expect(['celsius', 'fahrenheit']).toContain(cfg.unit);
  });

  test('saveConfig and loadConfig roundtrip', async () => {
    // Create a known directory for testing
    const testDir = join(TEST_CONFIG_DIR, 'roundtrip');
    mkdirSync(testDir, { recursive: true });
    process.env.WEATHER_CLI_CONFIG_DIR = testDir;

    const mod = await import('./config');
    const data = {
      defaultCity: 'Madrid',
      cities: [{ name: 'Madrid', latitude: 40.4168, longitude: -3.7038 }],
      unit: 'celsius' as const,
    };
    mod.saveConfig(data);
    const loaded = mod.loadConfig();
    expect(loaded.defaultCity).toBe('Madrid');
    expect(loaded.cities).toHaveLength(1);
    expect(loaded.cities[0]!.name).toBe('Madrid');
    expect(loaded.unit).toBe('celsius');
  });

  test('saveConfig creates directory if missing', async () => {
    const newDir = join(TEST_CONFIG_DIR, 'new-dir');
    rmSync(newDir, { recursive: true, force: true });
    process.env.WEATHER_CLI_CONFIG_DIR = newDir;

    const mod = await import('./config');
    const data = {
      defaultCity: null,
      cities: [{ name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 }],
      unit: 'fahrenheit' as const,
    };
    mod.saveConfig(data);
    expect(existsSync(newDir)).toBe(true);
    expect(existsSync(join(newDir, 'config.json'))).toBe(true);
  });
});