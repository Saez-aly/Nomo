// Record relationships (spec 03.2 / 15 / 15.1). Links are stored as references
// (makeRef: collection + id + a display label), never as copies.
// [NOMO-SECURITY] A record can only link to records of the same user: every
// lookup here is scoped to userId.
// [NOMO-DECISION] D-011 pick 3: deleting a note or food does NOT touch records that
// point to it. The app finds out at read time and says "… was deleted".
// [NOMO-CHANGEPOINT] Phase 10: the relationship service grows here (gifts, events,
// people, photos) and may clean up or flag dangling links.
import { Note } from '../models/Note.js';
import { Food } from '../models/Food.js';
import { Favorite } from '../models/Favorite.js';
import { makeRef } from '../lib/recordRef.js';
import { makeSnippet } from '../lib/snippet.js';
import { HttpError, notFound } from '../lib/errors.js';

const linkError = (field, message) => new HttpError(400, 'Please fix the highlighted fields.', { [field]: message });

/** Reference to one of the user's notes, or null when noteId is null. */
export async function noteRef(userId, noteId, field = 'sourceNoteId') {
  if (noteId == null) return null;
  const note = await Note.findOne({ _id: noteId, userId }).select('title body');
  if (!note) throw linkError(field, "That note doesn't exist any more.");
  return makeRef('notes', note._id, note.title || makeSnippet(note.body, '', { length: 80 }));
}

/** Reference to one of the user's foods, or null when foodId is null. */
export async function foodRef(userId, foodId, field = 'foodId') {
  if (foodId == null) return null;
  const food = await Food.findOne({ _id: foodId, userId }).select('name');
  if (!food) throw linkError(field, "That food doesn't exist any more.");
  return makeRef('foods', food._id, food.name);
}

/** Foods and favorites made from one note (shown on the note page). */
export async function listLinkedToNote(userId, noteId) {
  if (!(await Note.exists({ _id: noteId, userId }))) throw notFound('Note not found');
  const id = String(noteId);
  const [foods, favorites] = await Promise.all([
    Food.find({ userId, 'sourceNote.id': id }).select('name').sort({ createdAt: 1 }),
    Favorite.find({ userId, 'sourceNote.id': id }).select('name category').sort({ createdAt: 1 }),
  ]);
  return {
    foods:     foods.map((f) => ({ id: String(f._id), name: f.name })),
    favorites: favorites.map((f) => ({ id: String(f._id), name: f.name, category: f.category })),
  };
}
