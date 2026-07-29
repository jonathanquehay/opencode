import { describe, test, expect, spyOn, beforeEach, afterEach } from 'bun:test';

let logSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  logSpy = spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  logSpy.mockRestore();
});

describe('showMenu', () => {
  test('prints menu with all 9 options', async () => {
    const { showMenu } = await import('../../src/presentation/menu');
    showMenu(3, '°C');
    expect(logSpy).toHaveBeenCalledTimes(13);
    const allText = logSpy.mock.calls.map(c => c[0] as string).join('\n');
    expect(allText).toContain('WEATHER CLI');
    expect(allText).toContain('1.');
    expect(allText).toContain('2.');
    expect(allText).toContain('3.');
    expect(allText).toContain('4.');
    expect(allText).toContain('5.');
    expect(allText).toContain('6.');
    expect(allText).toContain('7.');
    expect(allText).toContain('8.');
    expect(allText).toContain('9.');
  });

  test('displays city count in relevant options', async () => {
    const { showMenu } = await import('../../src/presentation/menu');
    showMenu(5, '°C');
    const allText = logSpy.mock.calls.map(c => c[0] as string).join('\n');
    expect(allText).toContain('(5)');
  });

  test('displays unit label in settings option', async () => {
    const { showMenu } = await import('../../src/presentation/menu');
    showMenu(0, '°F');
    const allText = logSpy.mock.calls.map(c => c[0] as string).join('\n');
    expect(allText).toContain('°F');
  });
});
