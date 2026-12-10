// Date helpers. Calendar dates are 'YYYY-MM-DD' strings (no time zone), so
// "Dec 8" never shifts to "Dec 7" for users in a different time zone.
// Pure functions: unit-tested in dates.test.ts (npm run test:web).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n: number) => String(n).padStart(2, '0');

function isRealDate(y: number, m: number, d: number): boolean {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Turns what the user typed into 'YYYY-MM-DD', or null if it isn't a real date.
 * [NOMO-CONFIG] Accepted (D-009 C4):
 *   120826      mmddyy (primary) → 2026-12-08   (two-digit years = 2000–2099)
 *   12/08/2026  mm/dd/yyyy  (also 12-08-2026, 12.08.2026, 12/8/26)
 *   2026-12-08  from the date picker
 */
export function parseDateInput(raw: string): string | null {
  const s = raw.trim();
  let y: number, m: number, d: number;
  let match: RegExpExecArray | null;

  if ((match = /^(\d{2})(\d{2})(\d{2})$/.exec(s))) {
    [m, d, y] = [Number(match[1]), Number(match[2]), 2000 + Number(match[3])];
  } else if ((match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/.exec(s))) {
    [m, d] = [Number(match[1]), Number(match[2])];
    y = match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]);
  } else if ((match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) {
    [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else {
    return null;
  }
  return isRealDate(y, m, d) ? `${y}-${pad(m)}-${pad(d)}` : null;
}

/** 'YYYY-MM-DD' → '12/08/2026' (shown in the date field when editing). */
export function toDateInputText(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

/** Today in the user's own time zone, as 'YYYY-MM-DD'. */
export function todayIso(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function isoToLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 'YYYY-MM-DD' → 'Dec 8, 2026' (year left out when it is this year). */
export function formatDay(iso: string, now: Date = new Date()): string {
  const dt = isoToLocal(iso);
  const base = `${MONTHS[dt.getMonth()]} ${dt.getDate()}`;
  return dt.getFullYear() === now.getFullYear() ? base : `${base}, ${dt.getFullYear()}`;
}

/** Whole days from today to the date (negative = past). */
export function daysFromToday(iso: string, now: Date = new Date()): number {
  const today = isoToLocal(todayIso(now));
  return Math.round((isoToLocal(iso).getTime() - today.getTime()) / 86_400_000);
}

/**
 * Friendly label for a reminder date (spec 05.3, D-009):
 *   Today · Tomorrow · this Thursday (2–6 days) · next Tuesday (7–13 days) · Dec 22
 *   Past: Yesterday (overdue) · Overdue · Dec 2
 */
export function friendlyDate(iso: string, now: Date = new Date()): string {
  const days = daysFromToday(iso, now);
  const weekday = WEEKDAYS[isoToLocal(iso).getDay()];
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days < 0) return `Overdue · ${formatDay(iso, now)}`;
  if (days <= 6) return `this ${weekday}`;
  if (days <= 13) return `next ${weekday}`;
  return formatDay(iso, now);
}

/** ISO timestamp → 'just now', '5m ago', '3h ago', '2d ago', else 'Dec 8'. */
export function timeAgo(isoDateTime: string, now: Date = new Date()): string {
  const diff = Math.max(0, now.getTime() - new Date(isoDateTime).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return formatDay(todayIso(new Date(isoDateTime)), now);
}

/** ISO timestamp → 'Dec 8, 2026 · 3:40 PM' (for replies and history). */
export function formatDateTime(isoDateTime: string): string {
  const dt = new Date(isoDateTime);
  const time = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${MONTHS[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()} · ${time}`;
}
