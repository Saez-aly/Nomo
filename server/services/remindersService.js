// Reminders business logic (D-010: separate from Notes). Every query is scoped
// to userId (spec 16); userId always comes from req.user.id.
import { Reminder } from '../models/Reminder.js';
import { scopeToUser } from '../plugins/userScope.js';
import { REMINDER_LIMITS } from '../config/reminders.js';
import { HttpError, notFound } from '../lib/errors.js';
import { isPlainObject, parseIsoDate, cleanClientId } from '../lib/validate.js';

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

export function toReminderDto(doc) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id:          String(o._id),
    text:        o.text,
    date:        o.date,
    completedAt: o.completedAt ?? null,
    createdAt:   o.createdAt,
    updatedAt:   o.updatedAt,
  };
}

/**
 * Validate reminder input. Only text, date and completed are accepted.
 * @param {object} input
 * @param {{ current?: object|null }} [opts] - existing reminder when updating
 */
export function cleanReminderInput(input, { current = null } = {}) {
  if (!isPlainObject(input)) throw new HttpError(400, 'Request body must be a JSON object.');
  const creating = !current;
  const fields = {};
  const errors = {};

  if (has(input, 'text') || creating) {
    const v = typeof input.text === 'string' ? input.text.replace(/\s+/g, ' ').trim() : '';
    if (!v) errors.text = 'Write what to remember.';
    else if (v.length > REMINDER_LIMITS.text) errors.text = `Keep it under ${REMINDER_LIMITS.text} characters.`;
    else fields.text = v;
  }

  if (has(input, 'date') || creating) {
    const d = typeof input.date === 'string' ? parseIsoDate(input.date) : null;
    if (d) fields.date = d;
    else errors.date = input.date ? "That date isn't valid. Try 120826." : 'Pick a date.';
  }

  if (has(input, 'completed')) {
    if (typeof input.completed !== 'boolean') errors.completed = 'Completed must be true or false.';
    else if (!input.completed) fields.completedAt = null;
    else if (!current?.completedAt) fields.completedAt = new Date(); // keep the first tick time
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  return fields;
}

async function findOwned(userId, id) {
  const r = await scopeToUser(Reminder.findOne({ _id: id }), userId);
  if (!r) throw notFound('Reminder not found');
  return r;
}

/**
 * Open reminders, overdue first, then nearest date.
 * @param {{ from?: string, includeCompleted?: boolean, limit?: unknown }} [opts]
 *   from: 'YYYY-MM-DD' — only reminders on or after this date (omit to include overdue).
 */
export async function listReminders(userId, { from, includeCompleted = false, limit } = {}) {
  const max = Math.min(Math.max(parseInt(limit, 10) || REMINDER_LIMITS.listDefault, 1), REMINDER_LIMITS.listMax);
  const filter = { userId };
  if (from != null && from !== '') {
    const d = typeof from === 'string' ? parseIsoDate(from) : null;
    if (!d) throw new HttpError(400, 'Invalid "from" date. Use YYYY-MM-DD.');
    filter.date = { $gte: d };
  }
  if (!includeCompleted) filter.completedAt = null;
  const docs = await Reminder.find(filter).sort({ date: 1, _id: 1 }).limit(max);
  return docs.map(toReminderDto);
}

export async function createReminder(userId, input) {
  const clientId = cleanClientId(input?.clientId);
  const fields = cleanReminderInput(input);

  if (clientId) {
    const existing = await Reminder.findOne({ userId, clientId });
    if (existing) return { reminder: toReminderDto(existing), created: false };
  }
  try {
    const r = await Reminder.create({ ...fields, userId, clientId });
    return { reminder: toReminderDto(r), created: true };
  } catch (err) {
    // Two identical submits racing: return the one that won.
    if (err?.code === 11000 && clientId) {
      const existing = await Reminder.findOne({ userId, clientId });
      if (existing) return { reminder: toReminderDto(existing), created: false };
    }
    throw err;
  }
}

export async function updateReminder(userId, id, input) {
  const r = await findOwned(userId, id);
  r.set(cleanReminderInput(input, { current: r }));
  await r.save();
  return toReminderDto(r);
}

export async function deleteReminder(userId, id) {
  const r = await scopeToUser(Reminder.findOneAndDelete({ _id: id }), userId);
  if (!r) throw notFound('Reminder not found');
}
