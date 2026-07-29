import { describe, test, expect, afterEach } from 'bun:test';

const origFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = origFetch;
});

function mockFetch(data: unknown, ok = true) {
  const fakeFetch = () =>
    Promise.resolve(
      new Response(JSON.stringify(data), {
        status: ok ? 200 : 404,
        statusText: ok ? 'OK' : 'Not Found',
        headers: { 'Content-Type': 'application/json' },
      })
    );
  globalThis.fetch = fakeFetch as typeof fetch;
}

describe('getWeather', () => {
  test('returns temperature and unit', async () => {
    mockFetch({
      current: { temperature_2m: 22.5 },
      current_units: { temperature_2m: '°C' },
    });
    const { getWeather } = await import('../../src/api/weather');
    const result = await getWeather(40.4168, -3.7038, 'celsius');
    expect(result.temperature).toBe(22.5);
    expect(result.unit).toBe('°C');
  });

  test('uses fahrenheit when requested', async () => {
    mockFetch({
      current: { temperature_2m: 72 },
      current_units: { temperature_2m: '°F' },
    });
    const { getWeather } = await import('../../src/api/weather');
    const result = await getWeather(40.4168, -3.7038, 'fahrenheit');
    expect(result.unit).toBe('°F');
  });

  test('throws when current data missing', async () => {
    mockFetch({});
    const { getWeather } = await import('../../src/api/weather');
    expect(getWeather(0, 0, 'celsius')).rejects.toThrow();
  });
});

describe('getForecast', () => {
  test('returns 5 days of forecast with temps', async () => {
    mockFetch({
      daily: {
        time: ['2026-07-29', '2026-07-30', '2026-07-31', '2026-08-01', '2026-08-02'],
        temperature_2m_max: [32, 31, 29, 28, 30],
        temperature_2m_min: [18, 17, 16, 15, 17],
      },
      daily_units: { temperature_2m_max: '°C' },
    });
    const { getForecast } = await import('../../src/api/weather');
    const result = await getForecast(40.4168, -3.7038, 'celsius');
    expect(result.days).toHaveLength(5);
    expect(result.days[0]!.date).toBe('2026-07-29');
    expect(result.days[0]!.tempMax).toBe(32);
    expect(result.days[0]!.tempMin).toBe(18);
    expect(result.unit).toBe('°C');
  });

  test('uses fahrenheit unit', async () => {
    mockFetch({
      daily: {
        time: ['2026-07-29', '2026-07-30', '2026-07-31', '2026-08-01', '2026-08-02'],
        temperature_2m_max: [90, 88, 85, 87, 86],
        temperature_2m_min: [65, 63, 60, 62, 61],
      },
      daily_units: { temperature_2m_max: '°F' },
    });
    const { getForecast } = await import('../../src/api/weather');
    const result = await getForecast(40.4168, -3.7038, 'fahrenheit');
    expect(result.unit).toBe('°F');
    expect(result.days).toHaveLength(5);
  });

  test('throws when daily data missing', async () => {
    mockFetch({});
    const { getForecast } = await import('../../src/api/weather');
    expect(getForecast(0, 0, 'celsius')).rejects.toThrow();
  });
});
