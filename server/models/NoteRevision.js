// Snapshot of a note's title + body as they were BEFORE an edit (spec 10.1).
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';

const noteRevisionSchema = new mongoose.Schema({
  noteId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
  title:   { type: String, default: '' },
  body:    { type: String, required: true },
  savedAt: { type: Date, default: Date.now },
});

noteRevisionSchema.plugin(userScopePlugin);
noteRevisionSchema.index({ userId: 1, noteId: 1, savedAt: -1 });

export const NoteRevision =
  mongoose.models.NoteRevision || mongoose.model('NoteRevision', noteRevisionSchema);
