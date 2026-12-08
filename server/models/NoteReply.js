// Dated follow-ups ("replies") that belong to one note. A separate collection, so
// they can never appear in the main feed, and the parent note has no unbounded array.
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';

const noteReplySchema = new mongoose.Schema({
  noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
  body:   { type: String, required: true },
});

noteReplySchema.plugin(userScopePlugin);
noteReplySchema.index({ userId: 1, noteId: 1, createdAt: 1 });

export const NoteReply = mongoose.models.NoteReply || mongoose.model('NoteReply', noteReplySchema);
