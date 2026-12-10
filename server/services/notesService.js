// All Notes business logic. Routes stay thin; every query is scoped to userId
// (spec 16). userId always comes from req.user.id, never from the request body.
import { Note } from '../models/Note.js';
import { NoteReply } from '../models/NoteReply.js';
import { NoteRevision } from '../models/NoteRevision.js';
import { scopeToUser } from '../plugins/userScope.js';
import { NOTE_LIMITS, TYPE_KEY_PATTERN, REMINDER_TYPE_KEY, REMINDER_LIMITS } from '../config/notes.js';
import { HttpError, notFound } from '../lib/errors.js';
import { normalizeTag } from '../lib/tags.js';
import { escapeRegex, makeSnippet } from '../lib/snippet.js';
import { cleanNoteInput, cleanReplyInput, cleanClientId, parseEventDate } from './noteValidation.js';

// ── DTOs ─────────────────────────────────────────────────────────────────────

export function toNoteDto(doc, extra = {}) {
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id:             String(o._id),
    typeKey:        o.typeKey,
    title:          o.title ?? '',
    displayTitle:   o.title || makeSnippet(o.body, '', { length: 80 }), // nutshells have no title
    originalTitle:  o.originalTitle ?? '',
    originalText:   o.originalText,
    body:           o.body,
    tags:           o.tags ?? [],
    links:          o.links ?? [],
    location:       o.location ?? '',
    eventDate:      o.eventDate ?? null,
    attachments:    o.attachments ?? [],
    relatedRefs:    o.relatedRefs ?? [],
    lastActivityAt: o.lastActivityAt,
    editedAt:       o.editedAt ?? null,
    completedAt:    o.completedAt ?? null,
    createdAt:      o.createdAt,
    updatedAt:      o.updatedAt,
    ...extra,
  };
}

const toReplyDto = (r) => ({ id: String(r._id), noteId: String(r.noteId), body: r.body, createdAt: r.createdAt });

// ── Helpers ──────────────────────────────────────────────────────────────────

async function findOwnedNote(userId, id) {
  const note = await scopeToUser(Note.findOne({ _id: id }), userId);
  if (!note) throw notFound('Note not found');
  return note;
}

function buildFilter(userId, { search, typeKey, tag } = {}) {
  const filter = { userId };
  if (typeKey) {
    if (!TYPE_KEY_PATTERN.test(typeKey)) throw new HttpError(400, 'Invalid entry type filter.');
    filter.typeKey = typeKey;
  }
  if (tag) filter.tags = normalizeTag(tag);
  const q = typeof search === 'string' ? search.trim().slice(0, 100) : '';
  if (q) {
    // [NOMO-TODO] Escaped, user-scoped regex is fine for personal-sized data.
    // Move to Atlas Search when global search lands (Phase 10).
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { body: rx }, { tags: rx }, { location: rx }];
  }
  return { filter, q };
}

const sameValue = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// ── Notes ────────────────────────────────────────────────────────────────────

export async function listNotes(userId, query = {}) {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || NOTE_LIMITS.pageDefault, 1), NOTE_LIMITS.pageMax);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const { filter } = buildFilter(userId, query);

  const [docs, total] = await Promise.all([
    Note.find(filter).sort({ lastActivityAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Note.countDocuments(filter),
  ]);

  const counts = await NoteReply.aggregate([
    { $match: { userId, noteId: { $in: docs.map((d) => d._id) } } },
    { $group: { _id: '$noteId', n: { $sum: 1 } } },
  ]);
  const byNote = new Map(counts.map((c) => [String(c._id), c.n]));

  return {
    items: docs.map((d) => toNoteDto(d, { replyCount: byNote.get(String(d._id)) ?? 0 })),
    total, page, limit,
    hasMore: page * limit < total,
  };
}

/** Shared search-result shape so Phase 10 global search can merge every section. */
export async function searchNotes(userId, q, limit = 10) {
  const { filter, q: term } = buildFilter(userId, { search: q });
  if (!term) return [];
  const docs = await Note.find(filter).sort({ lastActivityAt: -1 }).limit(Math.min(limit, 25));
  return docs.map((d) => ({
    id: String(d._id),
    kind: 'note',
    typeKey: d.typeKey,
    title: d.title || makeSnippet(d.body, '', { length: 80 }),
    snippet: makeSnippet(d.body, term),
    url: `/notes/${d._id}`,
  }));
}

/** Counts for the dashboard (spec 03.3: derived from records, never stored). */
export async function getSummary(userId) {
  const rows = await Note.aggregate([{ $match: { userId } }, { $group: { _id: '$typeKey', n: { $sum: 1 } } }]);
  const byType = Object.fromEntries(rows.map((r) => [r._id, r.n]));
  return { total: rows.reduce((s, r) => s + r.n, 0), byType };
}

/**
 * Reminder notes, nearest date first (overdue ones come first, so nothing is missed).
 * Feeds dashboard Quick Reminders (spec 05.3).
 * [NOMO-CHANGEPOINT] Phase 6: the calendar service calls this as one of its
 * sources (D-009). It reads the note's date; it never copies it.
 *
 * @param {string} userId
 * @param {{ from?: string, includeCompleted?: boolean, limit?: unknown }} [opts]
 *   from: 'YYYY-MM-DD' — only reminders on or after this date (omit to include overdue).
 */
export async function listReminders(userId, { from, includeCompleted = false, limit } = {}) {
  const max = Math.min(Math.max(parseInt(limit, 10) || REMINDER_LIMITS.default, 1), REMINDER_LIMITS.max);
  const filter = { userId, typeKey: REMINDER_TYPE_KEY, eventDate: { $ne: null } };
  if (from != null && from !== '') {
    const d = typeof from === 'string' ? parseEventDate(from) : null;
    if (!d) throw new HttpError(400, 'Invalid "from" date. Use YYYY-MM-DD.');
    filter.eventDate = { $gte: d };
  }
  if (!includeCompleted) filter.completedAt = null;
  const docs = await Note.find(filter).sort({ eventDate: 1, _id: 1 }).limit(max);
  return docs.map((d) => toNoteDto(d));
}

export async function getNote(userId, id) {
  const note = await findOwnedNote(userId, id);
  const [replyCount, revisionCount] = await Promise.all([
    NoteReply.countDocuments({ userId, noteId: note._id }),
    NoteRevision.countDocuments({ userId, noteId: note._id }),
  ]);
  return toNoteDto(note, { replyCount, revisionCount });
}

export async function createNote(userId, input) {
  const clientId = cleanClientId(input?.clientId);
  const fields = cleanNoteInput(input);

  if (clientId) {
    const existing = await Note.findOne({ userId, clientId });
    if (existing) return { note: toNoteDto(existing), created: false };
  }

  try {
    const note = await Note.create({
      ...fields,
      userId,
      clientId,
      originalText:  fields.body,
      originalTitle: fields.title ?? '',
      lastActivityAt: new Date(),
    });
    return { note: toNoteDto(note), created: true };
  } catch (err) {
    // Two identical submits racing: return the one that won.
    if (err?.code === 11000 && clientId) {
      const existing = await Note.findOne({ userId, clientId });
      if (existing) return { note: toNoteDto(existing), created: false };
    }
    throw err;
  }
}

export async function updateNote(userId, id, input) {
  const note = await findOwnedNote(userId, id);
  const fields = cleanNoteInput(input, { current: note });

  const changed = Object.keys(fields).filter((k) => !sameValue(fields[k], note[k]));
  if (!changed.length) return getNote(userId, id);

  const now = new Date();
  let revision = null;

  // Spec 10.1: keep the previous version before overwriting it.
  if (changed.includes('title') || changed.includes('body')) {
    revision = await NoteRevision.create({
      userId, noteId: note._id, title: note.title, body: note.body, savedAt: now,
    });
  }

  // Ticking a reminder done is not an edit: it must not show "edited" or jump the feed.
  const contentChanged = changed.some((k) => k !== 'completedAt');

  try {
    note.set(fields);
    if (contentChanged) {
      note.editedAt = now;
      note.lastActivityAt = now;
    }
    await note.save();
  } catch (err) {
    if (revision) await NoteRevision.deleteOne({ _id: revision._id }).catch(() => {});
    throw err;
  }
  return getNote(userId, id);
}

export async function deleteNote(userId, id) {
  const note = await scopeToUser(Note.findOneAndDelete({ _id: id }), userId);
  if (!note) throw notFound('Note not found');
  await Promise.all([
    NoteReply.deleteMany({ userId, noteId: note._id }),
    NoteRevision.deleteMany({ userId, noteId: note._id }),
  ]);
  // [NOMO-TODO] Slice C: also delete the note's image files from storage.
  // [NOMO-CHANGEPOINT] Phase 10: other records may hold relatedRefs to this note;
  // the relationship service will clean or flag those.
}

// ── Replies ──────────────────────────────────────────────────────────────────

export async function listReplies(userId, noteId) {
  const note = await findOwnedNote(userId, noteId);
  const replies = await NoteReply.find({ userId, noteId: note._id }).sort({ createdAt: 1 });
  return replies.map(toReplyDto);
}

export async function addReply(userId, noteId, input) {
  const { body } = cleanReplyInput(input); // validate before touching the database
  const note = await findOwnedNote(userId, noteId);
  const reply = await NoteReply.create({ userId, noteId: note._id, body });
  // A reply counts as activity, but is not an edit: leave updatedAt alone.
  await Note.updateOne({ _id: note._id, userId }, { $set: { lastActivityAt: reply.createdAt } }, { timestamps: false });
  return toReplyDto(reply);
}

// [NOMO-TODO] Editing a reply needs revisions too (spec 10.1). Add and delete only for now.
export async function deleteReply(userId, noteId, replyId) {
  const reply = await NoteReply.findOneAndDelete({ _id: replyId, noteId, userId });
  if (!reply) throw notFound('Reply not found');
}

// ── History ──────────────────────────────────────────────────────────────────

export async function listRevisions(userId, noteId) {
  const note = await findOwnedNote(userId, noteId);
  const revisions = await NoteRevision.find({ userId, noteId: note._id }).sort({ savedAt: -1 });
  return {
    original: { title: note.originalTitle ?? '', body: note.originalText, savedAt: note.createdAt },
    revisions: revisions.map((r) => ({ id: String(r._id), title: r.title, body: r.body, savedAt: r.savedAt })),
  };
}
