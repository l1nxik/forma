import { describe, it, expect } from 'vitest';
import { localDate, addDays, parseDate } from './dates';
describe('local calendar dates', () => {
  it('uses local date components, including near UTC midnight', () => {
    const d = new Date(2026, 10, 15, 0, 15);
    expect(localDate(d)).toBe('2026-11-15');
  });
  it('crosses leap days and year boundaries', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
  it('crosses daylight saving boundaries as calendar dates', () => {
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02');
  });
  it('round trips without parsing an ISO date as UTC', () =>
    expect(localDate(parseDate('2026-11-15'))).toBe('2026-11-15'));
});

// Use local calendar arithmetic, including Sunday and year boundaries.
describe('weekly calendar', () => {
  it('keeps Sunday in the week that starts on Monday', async () => {
    const { weekDates } = await import('./dates');
    expect(weekDates('2026-11-15')).toEqual([
      '2026-11-09',
      '2026-11-10',
      '2026-11-11',
      '2026-11-12',
      '2026-11-13',
      '2026-11-14',
      '2026-11-15',
    ]);
  });
  it('handles a week shared by two years', async () => {
    const { weekDates } = await import('./dates');
    expect(weekDates('2027-01-01')[0]).toBe('2026-12-28');
    expect(weekDates('2027-01-01')[6]).toBe('2027-01-03');
  });
  it('advances by calendar days through daylight-saving transitions', async () => {
    const { weekDates } = await import('./dates');
    expect(weekDates('2026-03-08')).toEqual([
      '2026-03-02',
      '2026-03-03',
      '2026-03-04',
      '2026-03-05',
      '2026-03-06',
      '2026-03-07',
      '2026-03-08',
    ]);
  });
});
