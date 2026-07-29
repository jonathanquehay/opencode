import { describe, test, expect } from 'bun:test';
import { formatDate } from '../../src/utils/format';

describe('formatDate', () => {
  test('formats a Monday date correctly', () => {
    // 2026-07-27 is a Monday
    const result = formatDate('2026-07-27');
    expect(result).toBe('lun 27/07');
  });

  test('formats a Wednesday date correctly', () => {
    // 2026-07-29 is a Wednesday
    const result = formatDate('2026-07-29');
    expect(result).toBe('mié 29/07');
  });

  test('formats a Sunday date correctly', () => {
    // 2026-08-02 is a Sunday
    const result = formatDate('2026-08-02');
    expect(result).toBe('dom 02/08');
  });

  test('pads single-digit day with zero', () => {
    // 2026-08-03 is a Monday
    const result = formatDate('2026-08-03');
    expect(result).toBe('lun 03/08');
  });

  test('handles month boundary', () => {
    // 2026-07-31 is a Friday
    const result = formatDate('2026-07-31');
    expect(result).toBe('vie 31/07');
  });

  test('handles different year', () => {
    // 2027-01-01 is a Friday
    const result = formatDate('2027-01-01');
    expect(result).toBe('vie 01/01');
  });

  test('handles all day names', () => {
    // Verify all 7 day names are used correctly
    const testCases = [
      { date: '2026-07-27', expected: 'lun' },
      { date: '2026-07-28', expected: 'mar' },
      { date: '2026-07-29', expected: 'mié' },
      { date: '2026-07-30', expected: 'jue' },
      { date: '2026-07-31', expected: 'vie' },
      { date: '2026-08-01', expected: 'sáb' },
      { date: '2026-08-02', expected: 'dom' },
    ];

    for (const { date, expected } of testCases) {
      const result = formatDate(date);
      expect(result.startsWith(expected)).toBe(true);
    }
  });
});
