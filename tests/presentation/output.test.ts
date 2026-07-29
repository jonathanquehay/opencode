import { describe, test, expect, spyOn, beforeEach, afterEach } from 'bun:test';

let logSpy: ReturnType<typeof spyOn>;
let writeSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  logSpy = spyOn(console, 'log').mockImplementation(() => {});
  writeSpy = spyOn(process.stdout, 'write').mockImplementation(() => true);
});

afterEach(() => {
  logSpy.mockRestore();
  writeSpy.mockRestore();
});

describe('showWeather', () => {
  test('prints weather info with temp and unit', async () => {
    const { showWeather } = await import('../../src/presentation/output');
    showWeather('Madrid', 25, '°C');
    expect(logSpy).toHaveBeenCalledTimes(1);
    const msg = logSpy.mock.calls[0]![0] as string;
    expect(msg).toContain('Madrid');
    expect(msg).toContain('25');
    expect(msg).toContain('°C');
  });
});

describe('showError', () => {
  test('prints error message', async () => {
    const { showError } = await import('../../src/presentation/output');
    showError('Algo salió mal');
    expect(logSpy).toHaveBeenCalledTimes(1);
    const msg = logSpy.mock.calls[0]![0] as string;
    expect(msg).toContain('Algo salió mal');
  });
});

describe('showSuccess', () => {
  test('prints success message', async () => {
    const { showSuccess } = await import('../../src/presentation/output');
    showSuccess('Operación completada');
    expect(logSpy).toHaveBeenCalledTimes(1);
    const msg = logSpy.mock.calls[0]![0] as string;
    expect(msg).toContain('Operación completada');
  });
});

describe('showLoading', () => {
  test('writes loading message to stdout', async () => {
    const { showLoading } = await import('../../src/presentation/output');
    showLoading('Cargando');
    expect(writeSpy).toHaveBeenCalledTimes(1);
    const msg = writeSpy.mock.calls[0]![0] as string;
    expect(msg).toContain('Cargando');
  });
});

describe('clearLoading', () => {
  test('writes clear sequence to stdout', async () => {
    const { clearLoading } = await import('../../src/presentation/output');
    clearLoading();
    expect(writeSpy).toHaveBeenCalledTimes(1);
  });
});

describe('showCities', () => {
  test('prints empty message when no cities', async () => {
    const { showCities } = await import('../../src/presentation/output');
    showCities([], null);
    expect(logSpy).toHaveBeenCalledTimes(1);
    const msg = logSpy.mock.calls[0]![0] as string;
    expect(msg).toContain('No hay ciudades');
  });

  test('prints city list with numbered items', async () => {
    const { showCities } = await import('../../src/presentation/output');
    const cities = [{ name: 'Madrid' }, { name: 'Barcelona' }];
    showCities(cities, null);
    // showCities prints a leading empty line + one line per city
    expect(logSpy).toHaveBeenCalledTimes(3);
    const firstLine = logSpy.mock.calls[0]![0] as string;
    expect(firstLine).toBe('');
    const secondLine = logSpy.mock.calls[1]![0] as string;
    expect(secondLine).toContain('1.');
    expect(secondLine).toContain('Madrid');
  });

  test('marks default city', async () => {
    const { showCities } = await import('../../src/presentation/output');
    const cities = [{ name: 'Madrid' }, { name: 'Barcelona' }];
    showCities(cities, 'Madrid');
    const secondLine = logSpy.mock.calls[1]![0] as string;
    expect(secondLine).toContain('default');
  });
});

describe('showForecast', () => {
  test('prints forecast header and day rows', async () => {
    const { showForecast } = await import('../../src/presentation/output');
    showForecast('Madrid', [
      { date: '2026-07-29', tempMax: 32, tempMin: 18 },
      { date: '2026-07-30', tempMax: 31, tempMin: 17 },
    ], '°C');
    expect(logSpy).toHaveBeenCalledTimes(3);
    const header = logSpy.mock.calls[0]![0] as string;
    expect(header).toContain('Pronóstico');
    expect(header).toContain('Madrid');
  });
});
