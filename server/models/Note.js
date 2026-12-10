// [NOMO-DECISION] Spec 10 / 10.1 / 10.4. originalText + originalTitle are written once
// at creation and never overwritten by the service; edits change body/title and
// push a NoteRevision, so every earlier version stays viewable.
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';
import { refSchemaShape } from '../lib/recordRef.js';
import { TYPE_KEY_PATTERN, DEFAULT_TYPE_KEY } from '../config/notes.js';

// [NOMO-TODO] Slice C: image upload + slideshow. Shape reserved now so the
// collection does not need a migration later. The API does not accept it yet.
const attachmentSchema = new mongoose.Schema(
  {
    storageKey: { type: String, required: true },
    mimeType:   { type: String, required: true },
    sizeBytes:  { type: Number, default: 0 },
    caption:    { type: String, default: '' },
    order:      { type: Number, default: 0 },
  },
  { _id: true },
);

const noteSchema = new mongoose.Schema({
  typeKey:       { type: String, required: true, default: DEFAULT_TYPE_KEY, match: TYPE_KEY_PATTERN, index: true },
  title:         { type: String, default: '', trim: true, maxlength: 200 },
  originalTitle: { type: String, default: '' },
  originalText:  { type: String, required: true },
  body:          { type: String, required: true },
  tags:          { type: [String], default: [] },
  links:         { type: [String], default: [] },
  location:      { type: String, default: '', trim: true, maxlength: 100 },
  // 'YYYY-MM-DD' string: no timezone shifts. Formatted for display in src/lib/dates.ts.
  eventDate:     { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ },
  attachments:   { type: [attachmentSchema], default: [] },
  // [NOMO-CHANGEPOINT] Phase 10 relationship service fills and resolves these.
  relatedRefs:   { type: [new mongoose.Schema(refSchemaShape, { _id: false, suppressReservedKeysWarning: true })], default: [] },
  lastActivityAt:{ type: Date, default: Date.now },
  editedAt:      { type: Date, default: null },
  // Reminders only: when the user ticked it done. null = still open.
  // Older notes without this field count as open ({ completedAt: null } matches them).
  completedAt:   { type: Date, default: null },
  clientId:      { type: String, default: undefined },
});

noteSchema.plugin(userScopePlugin);
noteSchema.index({ userId: 1, lastActivityAt: -1 });
// "Upcoming reminders" for Quick Reminders (and the Phase 6 calendar): by type, then date.
noteSchema.index({ userId: 1, typeKey: 1, eventDate: 1 });
noteSchema.index({ userId: 1, tags: 1 });
// One create per (user, clientId): a retried submit returns the existing note.
noteSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

export const Note = mongoose.models.Note || mongoose.model('Note', noteSchema);
