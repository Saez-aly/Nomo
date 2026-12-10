// Pure validation for note input. No database access, so it is unit-testable.
// Messages match the wording agreed for the UI (Phase 3 field table).
import { NOTE_LIMITS, TYPE_KEY_PATTERN, DEFAULT_TYPE_KEY, NUTSHELL_TYPE_KEY, REMINDER_TYPE_KEY } from '../config/notes.js';
import { HttpError } from '../lib/errors.js';
import { normalizeTags } from '../lib/tags.js';

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const collapse = (s) => s.replace(/\s+/g, ' ').trim();

export function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

// [NOMO-SECURITY] Only http/https links are stored. Blocks javascript:, data:, file: etc.
export function validateLink(raw) {
  const link = typeof raw === 'string' ? raw.trim() : '';
  if (!link || link.length > NOTE_LIMITS.link || /\s/.test(link)) return null;
  try {
    const url = new URL(link);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname) return link;
  } catch { /* fall through */ }
  return null;
}

/** Accepts 'YYYY-MM-DD' only (the client converts MM/DD/YYYY and MMDDYY). */
export function parseEventDate(raw) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  const ok = date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
  return ok ? raw : null;
}

/**
 * Validate and clean note input. Only whitelisted fields are ever returned
 * (userId, originalText, timestamps etc. can never be set by a client).
 *
 * @param {object} input
 * @param {{ current?: object|null }} [opts] - existing note when updating
 * @returns {object} clean fields to write
 * @throws {HttpError} 400 with per-field messages
 */
export function cleanNoteInput(input, { current = null } = {}) {
  if (!isPlainObject(input)) throw new HttpError(400, 'Request body must be a JSON object.');
  const creating = !current;
  const fields = {};
  const errors = {};

  if (has(input, 'typeKey')) {
    const v = typeof input.typeKey === 'string' ? input.typeKey.trim().toLowerCase() : '';
    if (TYPE_KEY_PATTERN.test(v)) fields.typeKey = v;
    else errors.typeKey = 'Choose a valid entry type.';
  } else if (creating) {
    fields.typeKey = DEFAULT_TYPE_KEY;
  }

  if (has(input, 'title')) {
    if (input.title != null && typeof input.title !== 'string') errors.title = 'Please add a title.';
    else {
      const v = collapse(input.title ?? '');
      if (v.length > NOTE_LIMITS.title) errors.title = `Title is too long (max ${NOTE_LIMITS.title} characters).`;
      else fields.title = v;
    }
  }

  if (has(input, 'body')) {
    if (typeof input.body !== 'string' || !input.body.trim()) errors.body = 'Please write something before saving.';
    else if (input.body.length > NOTE_LIMITS.body) errors.body = `Text is too long (max ${NOTE_LIMITS.body} characters).`;
    else fields.body = input.body.replace(/\r\n/g, '\n'); // wording is kept as typed
  }

  if (has(input, 'tags')) {
    try {
      fields.tags = normalizeTags(input.tags, { maxTags: NOTE_LIMITS.tagsMax, maxLength: NOTE_LIMITS.tag });
    } catch (e) {
      if (e instanceof HttpError) errors.tags = e.fields.tags; else throw e;
    }
  }

  if (has(input, 'links')) {
    const list = input.links == null || input.links === '' ? [] : Array.isArray(input.links) ? input.links : [input.links];
    const cleaned = [];
    for (const item of list) {
      if (typeof item === 'string' && !item.trim()) continue; // blank rows are ignored
      const ok = validateLink(item);
      if (!ok) { errors.links = "That doesn't look like a web link. It should start with http:// or https://."; break; }
      cleaned.push(ok);
    }
    if (!errors.links) {
      const unique = [...new Set(cleaned)];
      if (unique.length > NOTE_LIMITS.linksMax) errors.links = `You can add up to ${NOTE_LIMITS.linksMax} links.`;
      else fields.links = unique;
    }
  }

  if (has(input, 'location')) {
    if (input.location != null && typeof input.location !== 'string') errors.location = 'Location must be text.';
    else {
      const v = collapse(input.location ?? '');
      if (v.length > NOTE_LIMITS.location) errors.location = `Location is too long (max ${NOTE_LIMITS.location} characters).`;
      else fields.location = v;
    }
  }

  if (has(input, 'eventDate')) {
    if (input.eventDate == null || input.eventDate === '') fields.eventDate = null;
    else {
      const d = typeof input.eventDate === 'string' ? parseEventDate(input.eventDate) : null;
      if (d) fields.eventDate = d;
      else errors.eventDate = "That date isn't valid. Try 12/08/2026 or 120826.";
    }
  }

  // Rules that depend on the final (merged) state.
  const typeKey = fields.typeKey ?? current?.typeKey;
  const title = fields.title ?? current?.title ?? '';
  const body = fields.body ?? current?.body;

  const eventDate = has(fields, 'eventDate') ? fields.eventDate : current?.eventDate ?? null;
  const isReminder = typeKey === REMINDER_TYPE_KEY;
  const titleOptional = typeKey === NUTSHELL_TYPE_KEY || isReminder;

  if (creating && !has(input, 'body')) errors.body ??= 'Please write something before saving.';
  if (!errors.title && !titleOptional && !title) errors.title = 'Please add a title.';
  if (!errors.eventDate && isReminder && !eventDate) errors.eventDate = 'Pick a date for this reminder.';

  // Ticking a reminder done. Only reminders can be completed.
  if (has(input, 'completed')) {
    if (typeof input.completed !== 'boolean') errors.completed = 'Completed must be true or false.';
    else if (!isReminder) errors.completed = 'Only reminders can be marked done.';
    else if (!input.completed) fields.completedAt = null;
    else if (!current?.completedAt) fields.completedAt = new Date(); // keep the first tick time
  } else if (!isReminder && current?.completedAt) {
    fields.completedAt = null; // type changed away from reminder
  }
  if (!errors.body && typeKey === NUTSHELL_TYPE_KEY && typeof body === 'string' && body.length > NOTE_LIMITS.nutshell) {
    errors.body = `Keep it under ${NOTE_LIMITS.nutshell} characters.`;
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  return fields;
}

export function cleanReplyInput(input) {
  if (!isPlainObject(input)) throw new HttpError(400, 'Request body must be a JSON object.');
  if (typeof input.body !== 'string' || !input.body.trim()) {
    throw new HttpError(400, 'Please fix the highlighted fields.', { body: 'Please write something before replying.' });
  }
  if (input.body.length > NOTE_LIMITS.reply) {
    throw new HttpError(400, 'Please fix the highlighted fields.', { body: `Reply is too long (max ${NOTE_LIMITS.reply} characters).` });
  }
  return { body: input.body.replace(/\r\n/g, '\n') };
}

/** clientId lets the app retry a create safely (spec 17.4: prevent duplicate submissions). */
export function cleanClientId(raw) {
  if (raw == null || raw === '') return undefined;
  if (typeof raw === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(raw)) return raw;
  throw new HttpError(400, 'Invalid request.', { clientId: 'Invalid client id.' });
}
