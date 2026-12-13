// Small input helpers shared by every section's validation (Notes, Reminders, later Foods…).
import { HttpError } from './errors.js';

export function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** Accepts 'YYYY-MM-DD' only (the client converts MM/DD/YYYY and MMDDYY). Returns null if invalid. */
export function parseIsoDate(raw) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  const ok = date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
  return ok ? raw : null;
}

/** clientId lets the app retry a create safely (spec 17.4: prevent duplicate submissions). */
export function cleanClientId(raw) {
  if (raw == null || raw === '') return undefined;
  if (typeof raw === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(raw)) return raw;
  throw new HttpError(400, 'Invalid request.', { clientId: 'Invalid client id.' });
}
