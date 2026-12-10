// Run: npm run test:web
import { describe, test, expect } from 'vitest';
import {
  parseDateInput, toDateInputText, todayIso, formatDay, friendlyDate, timeAgo,
} from './dates';

// A fixed "today" so tests never depend on the real date: Wednesday Dec 9, 2026, noon.
const NOW = new Date(2026, 11, 9, 12, 0, 0);

describe('parseDateInput', () => {
  test('mmddyy (primary format)', () => {
    expect(parseDateInput('120826')).toBe('2026-12-08');
    expect(parseDateInput(' 010127 ')).toBe('2027-01-01');
  });
  test('mm/dd/yyyy and friends', () => {
    expect(parseDateInput('12/08/2026')).toBe('2026-12-08');
    expect(parseDateInput('12-08-2026')).toBe('2026-12-08');
    expect(parseDateInput('12/8/26')).toBe('2026-12-08');
  });
  test('YYYY-MM-DD from the date picker', () => {
    expect(parseDateInput('2026-12-08')).toBe('2026-12-08');
  });
  test('rejects impossible or unknown dates', () => {
    for (const bad of ['', '13/01/2026', '022926', '02/30/2026', '1208', 'tomorrow', '2026/12/08']) {
      expect(parseDateInput(bad), bad).toBeNull();
    }
    expect(parseDateInput('022928')).toBe('2028-02-29'); // leap year is fine
  });
});

describe('display', () => {
  test('toDateInputText', () => {
    expect(toDateInputText('2026-12-08')).toBe('12/08/2026');
    expect(toDateInputText(null)).toBe('');
  });
  test('todayIso uses the local date', () => {
    expect(todayIso(NOW)).toBe('2026-12-09');
  });
  test('formatDay hides the current year', () => {
    expect(formatDay('2026-12-22', NOW)).toBe('Dec 22');
    expect(formatDay('2027-01-03', NOW)).toBe('Jan 3, 2027');
  });
});

describe('friendlyDate (reminder labels)', () => {
  test('near dates', () => {
    expect(friendlyDate('2026-12-09', NOW)).toBe('Today');
    expect(friendlyDate('2026-12-10', NOW)).toBe('Tomorrow');
    expect(friendlyDate('2026-12-08', NOW)).toBe('Yesterday');
  });
  test('this / next weekday', () => {
    expect(friendlyDate('2026-12-11', NOW)).toBe('this Friday');
    expect(friendlyDate('2026-12-15', NOW)).toBe('this Tuesday');
    expect(friendlyDate('2026-12-17', NOW)).toBe('next Thursday');
    expect(friendlyDate('2026-12-22', NOW)).toBe('next Tuesday');
  });
  test('far and overdue', () => {
    expect(friendlyDate('2026-12-23', NOW)).toBe('Dec 23');
    expect(friendlyDate('2026-12-02', NOW)).toBe('Overdue · Dec 2');
  });
});

describe('timeAgo', () => {
  test('short ranges', () => {
    expect(timeAgo(new Date(2026, 11, 9, 11, 59, 40).toISOString(), NOW)).toBe('just now');
    expect(timeAgo(new Date(2026, 11, 9, 11, 30).toISOString(), NOW)).toBe('30m ago');
    expect(timeAgo(new Date(2026, 11, 9, 9, 0).toISOString(), NOW)).toBe('3h ago');
    expect(timeAgo(new Date(2026, 11, 7, 12, 0).toISOString(), NOW)).toBe('2d ago');
    expect(timeAgo(new Date(2026, 10, 20, 12, 0).toISOString(), NOW)).toBe('Nov 20');
  });
});
