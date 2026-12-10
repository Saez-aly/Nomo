// HTTP-level tests of the validation / error paths. These never touch MongoDB
// (validation runs before any query), so they run without a database.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

process.env.AUTH_MODE = 'development';
process.env.NODE_ENV = 'development';

let server, base;
before(async () => {
  const { devAuthMiddleware } = await import('../middleware/devAuth.js');
  const { errorHandler } = await import('../middleware/errorHandler.js');
  const { default: notesRouter } = await import('../routes/notes.js');
  const app = express();
  app.use(express.json());
  app.use(devAuthMiddleware);
  app.use('/api/notes', notesRouter);
  app.use(errorHandler);
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}/api/notes`;
});
after(() => server?.close());

const send = (path, method, body, raw = false) =>
  fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: raw ? body : body === undefined ? undefined : JSON.stringify(body) })
    .then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

test('malformed id is 404, not 500', async () => {
  for (const [p, m] of [['/not-an-id', 'GET'], ['/zzz/replies', 'GET'], ['/zzz', 'DELETE'], ['/zzz/revisions', 'GET']]) {
    const r = await send(p, m);
    assert.equal(r.status, 404, `${m} ${p}`);
    assert.equal(r.json.ok, false);
  }
});

test('create with nothing returns per-field errors', async () => {
  const r = await send('', 'POST', {});
  assert.equal(r.status, 400);
  assert.equal(r.json.error.fields.title, 'Please add a title.');
  assert.equal(r.json.error.fields.body, 'Please write something before saving.');
});

test('create with a javascript: link is rejected', async () => {
  const r = await send('', 'POST', { title: 't', body: 'b', links: ['javascript:alert(1)'] });
  assert.equal(r.status, 400);
  assert.match(r.json.error.fields.links, /http:\/\/ or https:\/\//);
});

test('invalid JSON is a 400', async () => {
  const r = await send('', 'POST', '{not json', true);
  assert.equal(r.status, 400);
  assert.match(r.json.error.message, /valid JSON/);
});

test('invalid filter and empty reply are 400', async () => {
  assert.equal((await send('?typeKey=BAD%20KEY', 'GET')).status, 400);
  assert.equal((await send('/aaaaaaaaaaaaaaaaaaaaaaaa/replies', 'POST', { body: ' ' })).status, 400);
});

test('/reminders is not mistaken for a note id; bad "from" is 400', async () => {
  const r = await send('/reminders?from=12-08-2026', 'GET');
  assert.equal(r.status, 400);
  assert.match(r.json.error.message, /from/);
});

test('reminder without a date is a 400 with a field message', async () => {
  const r = await send('', 'POST', { typeKey: 'reminder', body: 'Buy her cheesecake' });
  assert.equal(r.status, 400);
  assert.equal(r.json.error.fields.eventDate, 'Pick a date for this reminder.');
});
