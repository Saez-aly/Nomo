// Reminders data functions: one per /api/reminders endpoint (D-010: separate from notes).
// [NOMO-OFFLINE] Phase 11: reads fall back to IndexedDB; writes go through the
// sync queue using clientId as the mutation id.
import { apiGet, apiPost, apiPatch, apiDelete } from '../lib/apiClient';
import type { Reminder, ReminderInput } from '../types/records';

type Envelope<T> = { ok: true; data: T };
const unwrap = <T>(p: Promise<Envelope<T>>): Promise<T> => p.then((r) => r.data);

export function fetchReminders(opts: { limit?: number; includeCompleted?: boolean } = {}): Promise<Reminder[]> {
  const qs = new URLSearchParams();
  if (opts.limit) qs.set('limit', String(opts.limit));
  if (opts.includeCompleted) qs.set('includeCompleted', 'true');
  const s = qs.toString();
  return unwrap(apiGet<Envelope<Reminder[]>>(`/reminders${s ? `?${s}` : ''}`));
}

export function createReminder(input: ReminderInput): Promise<Reminder> {
  return unwrap(apiPost<Envelope<Reminder>>('/reminders', input));
}

export function updateReminder(id: string, input: ReminderInput): Promise<Reminder> {
  return unwrap(apiPatch<Envelope<Reminder>>(`/reminders/${encodeURIComponent(id)}`, input));
}

export function deleteReminder(id: string): Promise<void> {
  return apiDelete(`/reminders/${encodeURIComponent(id)}`);
}
