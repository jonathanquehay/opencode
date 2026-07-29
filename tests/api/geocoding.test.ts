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

describe('searchCity', () => {
  test('returns parsed city results', async () => {
    mockFetch({
      results: [
        { name: 'Madrid', latitude: 40.4168, longitude: -3.7038, country: 'España' },
      ],
    });
    const { searchCity } = await import('../../src/api/geocoding');
    const results = await searchCity('Madrid');
    expect(results).toHaveLength(1);
    expect(results[0]!.name).toBe('Madrid');
    expect(results[0]!.country).toBe('España');
  });

  test('returns empty array when no results', async () => {
    mockFetch({});
    const { searchCity } = await import('../../src/api/geocoding');
    const results = await searchCity('xyz');
    expect(results).toEqual([]);
  });

  test('throws on HTTP error', async () => {
    mockFetch(null, false);
    const { searchCity } = await import('../../src/api/geocoding');
    expect(searchCity('error')).rejects.toThrow();
  });
});
