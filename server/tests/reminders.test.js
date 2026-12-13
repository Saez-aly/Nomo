// Reminders (D-010): validation, HTTP error paths, and a DB round-trip.
// The DB part runs against YOUR dev MongoDB with throw-away users and cleans up;
// it is skipped when MONGODB_URI is missing.
import 'dotenv/config';
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { cleanReminderInput } from '../services/remindersService.js';

process.env.AUTH_MODE = 'development';
process.env.NODE_ENV = 'development';

const fieldsOf = (fn) => { try { fn(); } catch (e) { return e.fields; } return null; };

describe('validation', () => {
  test('needs text and a date', () => {
    const e = fieldsOf(() => cleanReminderInput({}));
    assert.equal(e.text, 'Write what to remember.');
    assert.equal(e.date, 'Pick a date.');
    assert.deepEqual(cleanReminderInput({ text: '  Buy her   cheesecake ', date: '2026-12-10' }), { text: 'Buy her cheesecake', date: '2026-12-10' });
  });
  test('bad date and over-long text are refused', () => {
    assert.ok(fieldsOf(() => cleanReminderInput({ text: 'x', date: '2026-02-30' })).date);
    assert.ok(fieldsOf(() => cleanReminderInput({ text: 'x'.repeat(201), date: '2026-12-10' })).text);
  });
  test('completed: booleans only, first tick time is kept', () => {
    const open = { text: 'x', date: '2026-12-10', completedAt: null };
    assert.ok(cleanReminderInput({ completed: true }, { current: open }).completedAt instanceof Date);
    assert.equal(cleanReminderInput({ completed: false }, { current: { ...open, completedAt: new Date() } }).completedAt, null);
    assert.ok(!('completedAt' in cleanReminderInput({ completed: true }, { current: { ...open, completedAt: new Date() } })));
    assert.ok(fieldsOf(() => cleanReminderInput({ completed: 'yes' }, { current: open })).completed);
  });
  test('only whitelisted fields come back', () => {
    const f = cleanReminderInput({ text: 'x', date: '2026-12-10', userId: 'evil', typeKey: 'note' });
    assert.deepEqual(Object.keys(f).sort(), ['date', 'text']);
  });
});

describe('http', () => {
  let server, base;
  before(async () => {
    const { devAuthMiddleware } = await import('../middleware/devAuth.js');
    const { errorHandler } = await import('../middleware/errorHandler.js');
    const { default: router } = await import('../routes/reminders.js');
    const app = express();
    app.use(express.json());
    app.use(devAuthMiddleware);
    app.use('/api/reminders', router);
    app.use(errorHandler);
    await new Promise((r) => { server = app.listen(0, r); });
    base = `http://127.0.0.1:${server.address().port}/api/reminders`;
  });
  after(() => server?.close());
  const send = (path, method, body) =>
    fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

  test('malformed id is 404; bad "from" and empty create are 400', async () => {
    assert.equal((await send('/zzz', 'PATCH', { completed: true })).status, 404);
    assert.equal((await send('/zzz', 'DELETE')).status, 404);
    const r = await send('?from=12-08-2026', 'GET');
    assert.equal(r.status, 400);
    assert.match(r.json.error.message, /from/);
    const c = await send('', 'POST', {});
    assert.equal(c.status, 400);
    assert.equal(c.json.error.fields.date, 'Pick a date.');
  });
});

const SKIP = !process.env.MONGODB_URI && 'MONGODB_URI not set';
const A = 'nomo-test-A';
const B = 'nomo-test-B';

describe('database', () => {
  let svc, Reminder, Note;
  before(async () => {
    if (SKIP) return;
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    svc = await import('../services/remindersService.js');
    ({ Reminder } = await import('../models/Reminder.js'));
    ({ Note } = await import('../models/Note.js'));
    await Reminder.syncIndexes();
  });
  after(async () => {
    if (SKIP || !Reminder) return;
    await Reminder.deleteMany({ userId: { $in: [A, B] } });
    await mongoose.disconnect();
  });

  test('nearest first, tick done, delete, user-scoped, never a note', { skip: SKIP }, async () => {
    const mk = (text, date) => svc.createReminder(A, { text, date }).then((r) => r.reminder);
    const later = await mk('Buy her cheesecake', '2026-12-20');
    const soon  = await mk('Book the table', '2026-12-10');
    const past  = await mk('Call the florist', '2026-12-01');

    assert.equal(await Note.countDocuments({ userId: A, body: 'Buy her cheesecake' }), 0); // not in Notes

    let list = await svc.listReminders(A);
    assert.deepEqual(list.map((r) => r.id), [past.id, soon.id, later.id]); // overdue first, then nearest
    assert.deepEqual((await svc.listReminders(A, { from: '2026-12-09' })).map((r) => r.id), [soon.id, later.id]);

    assert.ok((await svc.updateReminder(A, soon.id, { completed: true })).completedAt);
    list = await svc.listReminders(A);
    assert.ok(!list.some((r) => r.id === soon.id));
    assert.ok((await svc.listReminders(A, { includeCompleted: true })).some((r) => r.id === soon.id));

    assert.equal((await svc.listReminders(B)).length, 0);
    await assert.rejects(svc.updateReminder(B, past.id, { completed: true }), (e) => e.status === 404);
    await assert.rejects(svc.deleteReminder(B, past.id), (e) => e.status === 404);

    await svc.deleteReminder(A, past.id);
    assert.ok(!(await svc.listReminders(A)).some((r) => r.id === past.id));
  });

  test('retrying a create with the same clientId makes one reminder', { skip: SKIP }, async () => {
    const input = { text: 'Once', date: '2026-12-11', clientId: 'test-client-id-123' };
    const [a, b] = await Promise.all([svc.createReminder(A, input), svc.createReminder(A, input)]);
    assert.equal(a.reminder.id, b.reminder.id);
  });
});
