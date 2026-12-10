// Service-level test against YOUR dev MongoDB (needs MONGODB_URI in .env).
// Uses throw-away userIds "nomo-test-A/B" and deletes everything it created.
// Skipped automatically when MONGODB_URI is missing.
import 'dotenv/config';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

const SKIP = !process.env.MONGODB_URI && 'MONGODB_URI not set';
const A = 'nomo-test-A';
const B = 'nomo-test-B';
let svc, Note, NoteReply, NoteRevision;

before(async () => {
  if (SKIP) return;
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  svc = await import('../services/notesService.js');
  ({ Note } = await import('../models/Note.js'));
  ({ NoteReply } = await import('../models/NoteReply.js'));
  ({ NoteRevision } = await import('../models/NoteRevision.js'));
  await Note.syncIndexes(); // creates the unique clientId index if missing
});

after(async () => {
    if (SKIP || !Note) return;
  for (const M of [Note, NoteReply, NoteRevision]) await M.deleteMany({ userId: { $in: [A, B] } });
  await mongoose.disconnect();
});

test('create → read → list → search', { skip: SKIP }, async () => {
  const { note, created } = await svc.createNote(A, { title: 'Papaitan', body: 'No onions please', tags: ['Craving'], location: 'Dubai, Alquoz', eventDate: '2026-12-08' });
  assert.equal(created, true);
  assert.equal(note.originalText, 'No onions please');
  assert.deepEqual(note.tags, ['craving']);

  assert.equal((await svc.getNote(A, note.id)).location, 'Dubai, Alquoz');
  const list = await svc.listNotes(A, { search: 'papa' });
  assert.equal(list.total, 1);
  assert.equal((await svc.searchNotes(A, 'onions'))[0].kind, 'note');
  assert.equal((await svc.getSummary(A)).total, 1);
});

test('edit keeps original and pushes a revision', { skip: SKIP }, async () => {
  const { note } = await svc.createNote(A, { title: 'T1', body: 'first' });
  await svc.updateNote(A, note.id, { body: 'second' });
  await svc.updateNote(A, note.id, { body: 'third', title: 'T2' });
  const now = await svc.getNote(A, note.id);
  assert.equal(now.body, 'third');
  assert.equal(now.originalText, 'first');        // never overwritten
  assert.equal(now.revisionCount, 2);
  const h = await svc.listRevisions(A, note.id);
  assert.equal(h.original.body, 'first');
  assert.deepEqual(h.revisions.map((r) => r.body), ['second', 'first']);
  // a tag-only edit makes no revision
  await svc.updateNote(A, note.id, { tags: ['x'] });
  assert.equal((await svc.getNote(A, note.id)).revisionCount, 2);
});

test('replies stay out of the feed and bump recent activity', { skip: SKIP }, async () => {
  const { note: n1 } = await svc.createNote(A, { title: 'older', body: 'a' });
  await new Promise((r) => setTimeout(r, 20));
  const { note: n2 } = await svc.createNote(A, { title: 'newer', body: 'b' });
  await svc.addReply(A, n1.id, { body: 'follow-up' });
  const feed = await svc.listNotes(A, {});
  assert.equal(feed.items[0].id, n1.id);                       // replied note moves up
  assert.equal(feed.items[0].replyCount, 1);
  assert.ok(!feed.items.some((i) => i.body === 'follow-up')); // reply is not an entry
  assert.equal((await svc.listReplies(A, n1.id)).length, 1);
  assert.equal(n2.title, 'newer');
});

test('retrying a create with the same clientId makes one note', { skip: SKIP }, async () => {
  const input = { title: 'dup', body: 'x', clientId: 'client-abc-12345' };
  const [r1, r2] = await Promise.all([svc.createNote(A, input), svc.createNote(A, input)]);
  assert.equal(r1.note.id, r2.note.id);
  assert.equal(await Note.countDocuments({ userId: A, clientId: 'client-abc-12345' }), 1);
});

test('delete cascades replies and revisions', { skip: SKIP }, async () => {
  const { note } = await svc.createNote(A, { title: 'gone', body: 'a' });
  await svc.addReply(A, note.id, { body: 'r' });
  await svc.updateNote(A, note.id, { body: 'b' });
  await svc.deleteNote(A, note.id);
  assert.equal(await NoteReply.countDocuments({ noteId: note.id }), 0);
  assert.equal(await NoteRevision.countDocuments({ noteId: note.id }), 0);
  await assert.rejects(svc.getNote(A, note.id), (e) => e.status === 404);
});

test('user B can never see or touch user A records', { skip: SKIP }, async () => {
  const { note } = await svc.createNote(A, { title: 'private', body: 'secret' });
  await assert.rejects(svc.getNote(B, note.id), (e) => e.status === 404);
  await assert.rejects(svc.updateNote(B, note.id, { body: 'hacked' }), (e) => e.status === 404);
  await assert.rejects(svc.deleteNote(B, note.id), (e) => e.status === 404);
  await assert.rejects(svc.addReply(B, note.id, { body: 'x' }), (e) => e.status === 404);
  await assert.rejects(svc.listRevisions(B, note.id), (e) => e.status === 404);
  assert.equal((await svc.listNotes(B, { search: 'secret' })).total, 0);
  assert.equal((await svc.getNote(A, note.id)).body, 'secret');
});

test('reminders: nearest first, tick done without "edited", user-scoped', { skip: SKIP }, async () => {
  const mk = (body, eventDate) => svc.createNote(A, { typeKey: 'reminder', body, eventDate }).then((r) => r.note);
  const later = await mk('Buy her cheesecake', '2026-12-20');
  const soon  = await mk('Book the table', '2026-12-10');
  const past  = await mk('Call the florist', '2026-12-01');
  await svc.createNote(A, { title: 'not a reminder', body: 'x', eventDate: '2026-12-05' });

  let list = await svc.listReminders(A);
  assert.deepEqual(list.map((r) => r.id), [past.id, soon.id, later.id]); // overdue first, then nearest
  assert.deepEqual((await svc.listReminders(A, { from: '2026-12-09' })).map((r) => r.id), [soon.id, later.id]);

  const done = await svc.updateNote(A, soon.id, { completed: true });
  assert.ok(done.completedAt);
  assert.equal(done.editedAt, null);                           // ticking is not an edit
  assert.equal(done.revisionCount, 0);
  list = await svc.listReminders(A);
  assert.ok(!list.some((r) => r.id === soon.id));              // done ones leave Quick Reminders
  assert.ok((await svc.listReminders(A, { includeCompleted: true })).some((r) => r.id === soon.id));

  assert.equal((await svc.listReminders(B)).length, 0);        // user B sees none of A's
  await assert.rejects(svc.updateNote(B, past.id, { completed: true }), (e) => e.status === 404);
});
