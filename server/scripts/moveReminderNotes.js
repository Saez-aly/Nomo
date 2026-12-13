// One-time move (D-010): old "reminder" notes → the new reminders collection.
// Safe to run more than once (it only finds notes still typed 'reminder').
//
//   node server/scripts/moveReminderNotes.js          ← dry run: shows what would move
//   node server/scripts/moveReminderNotes.js --apply  ← really moves them
//
// [NOMO-SECURITY] Reads MONGODB_URI from .env; never prints it.
import 'dotenv/config';
import mongoose from 'mongoose';
import { Note } from '../models/Note.js';
import { NoteReply } from '../models/NoteReply.js';
import { NoteRevision } from '../models/NoteRevision.js';
import { Reminder } from '../models/Reminder.js';
import { REMINDER_LIMITS } from '../config/reminders.js';

const APPLY = process.argv.includes('--apply');

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set in .env');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
try {
  // lean(): read raw documents, including the old completedAt field.
  const old = await Note.find({ typeKey: 'reminder' }).lean();
  console.log(`${old.length} reminder note(s) found. ${APPLY ? 'Moving…' : 'Dry run (add --apply to move).'}`);

  for (const n of old) {
    const text = (n.title || n.body || '').replace(/\s+/g, ' ').trim().slice(0, REMINDER_LIMITS.text) || 'Reminder';
    const date = n.eventDate || new Date(n.createdAt).toISOString().slice(0, 10);
    console.log(`  • ${date}  ${text}${n.completedAt ? '  (done)' : ''}`);
    if (!APPLY) continue;

    await Reminder.create({
      userId: n.userId, text, date,
      completedAt: n.completedAt ?? null,
      createdAt: n.createdAt,
    });
    await Promise.all([
      Note.deleteOne({ _id: n._id, userId: n.userId }),
      NoteReply.deleteMany({ noteId: n._id, userId: n.userId }),
      NoteRevision.deleteMany({ noteId: n._id, userId: n.userId }),
    ]);
  }
  if (APPLY) console.log('Done.');
} finally {
  await mongoose.disconnect();
}
