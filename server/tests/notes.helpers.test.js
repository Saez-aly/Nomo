// Pure unit tests: no database, no server. Run: npm run test:server
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTag, normalizeTags } from '../lib/tags.js';
import { makeSnippet, escapeRegex } from '../lib/snippet.js';
import { cleanNoteInput, cleanReplyInput, validateLink, parseEventDate } from '../services/noteValidation.js';

const fieldsOf = (fn) => { try { fn(); } catch (e) { return e.fields; } return null; };

describe('tags', () => {
  test('normalises case, #, spaces and duplicates', () => {
    assert.deepEqual(normalizeTags([' Craving ', '#craving', 'FILIPINO  food'], { maxTags: 20, maxLength: 30 }), ['craving', 'filipino food']);
    assert.equal(normalizeTag('  #Hello '), 'hello');
  });
  test('accepts a comma-separated string', () => {
    assert.deepEqual(normalizeTags('a, b ,,A', { maxTags: 20, maxLength: 30 }), ['a', 'b']);
  });
  test('rejects over-long tags', () => {
    assert.match(fieldsOf(() => normalizeTags(['x'.repeat(31)], { maxTags: 20, maxLength: 30 })).tags, /up to 30/);
  });
});

describe('links', () => {
  test('accepts http and https only', () => {
    assert.equal(validateLink('https://example.com/a?b=1'), 'https://example.com/a?b=1');
    assert.equal(validateLink('http://example.com'), 'http://example.com');
    for (const bad of ['javascript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd', 'example.com', 'https://', 'https://a b.com', '', null, 42]) {
      assert.equal(validateLink(bad), null, String(bad));
    }
  });
});

describe('dates', () => {
  test('accepts only real YYYY-MM-DD dates', () => {
    assert.equal(parseEventDate('2026-12-08'), '2026-12-08');
    assert.equal(parseEventDate('2028-02-29'), '2028-02-29');
    for (const bad of ['2026-02-30', '2026-13-01', '12/08/2026', '120826', '2026-1-1']) assert.equal(parseEventDate(bad), null, bad);
  });
});

describe('cleanNoteInput', () => {
  test('creates a valid note with defaults', () => {
    const f = cleanNoteInput({ title: ' Papaitan ', body: 'No onions', tags: ['Craving'] });
    assert.equal(f.typeKey, 'note');
    assert.equal(f.title, 'Papaitan');
    assert.deepEqual(f.tags, ['craving']);
  });
  test('requires title and body', () => {
    const f = fieldsOf(() => cleanNoteInput({}));
    assert.equal(f.title, 'Please add a title.');
    assert.equal(f.body, 'Please write something before saving.');
  });
  test('nutshell needs no title but is capped at 280', () => {
    assert.equal(cleanNoteInput({ typeKey: 'nutshell', body: 'quick line' }).typeKey, 'nutshell');
    assert.match(fieldsOf(() => cleanNoteInput({ typeKey: 'nutshell', body: 'x'.repeat(281) })).body, /280/);
  });
  test('reports link, date, location and type errors per field', () => {
    const f = fieldsOf(() => cleanNoteInput({
      title: 't', body: 'b', links: ['javascript:alert(1)'], eventDate: '2026-02-30',
      location: 'x'.repeat(101), typeKey: 'Bad Key!',
    }));
    assert.ok(f.links && f.eventDate && f.location && f.typeKey);
  });
  test('blank link rows are ignored; empty date clears', () => {
    const f = cleanNoteInput({ title: 't', body: 'b', links: ['', '  '], eventDate: '' });
    assert.deepEqual(f.links, []);
    assert.equal(f.eventDate, null);
  });
  test('never returns fields a client must not set', () => {
    const f = cleanNoteInput({ title: 't', body: 'b', userId: 'evil', originalText: 'evil', createdAt: 1, attachments: [{}] });
    for (const k of ['userId', 'originalText', 'createdAt', 'attachments']) assert.ok(!(k in f), k);
  });
  test('update keeps rules for merged state', () => {
    const current = { typeKey: 'note', title: 'T', body: 'B' };
    assert.deepEqual(cleanNoteInput({ location: 'Dubai, Alquoz' }, { current }), { location: 'Dubai, Alquoz' });
    assert.ok(fieldsOf(() => cleanNoteInput({ title: '' }, { current })).title);
    assert.ok(fieldsOf(() => cleanNoteInput({ typeKey: 'nutshell' }, { current: { ...current, body: 'x'.repeat(300) } })).body);
  });
  test('rejects a non-object body', () => {
    assert.throws(() => cleanNoteInput([]), /JSON object/);
  });
});

describe('reminders', () => {
  test('a reminder needs a date but no title', () => {
    const f = cleanNoteInput({ typeKey: 'reminder', body: 'Buy her cheesecake', eventDate: '2026-12-10' });
    assert.equal(f.typeKey, 'reminder');
    assert.equal(f.eventDate, '2026-12-10');
    const e = fieldsOf(() => cleanNoteInput({ typeKey: 'reminder', body: 'Buy her cheesecake' }));
    assert.equal(e.eventDate, 'Pick a date for this reminder.');
    assert.ok(!e.title);
  });
  test('clearing the date of an existing reminder is refused', () => {
    const current = { typeKey: 'reminder', title: '', body: 'x', eventDate: '2026-12-10' };
    assert.ok(fieldsOf(() => cleanNoteInput({ eventDate: '' }, { current })).eventDate);
  });
  test('completed: only reminders, only booleans, first tick time is kept', () => {
    const open = { typeKey: 'reminder', title: '', body: 'x', eventDate: '2026-12-10', completedAt: null };
    assert.ok(cleanNoteInput({ completed: true }, { current: open }).completedAt instanceof Date);
    assert.equal(cleanNoteInput({ completed: false }, { current: { ...open, completedAt: new Date() } }).completedAt, null);
    assert.ok(!('completedAt' in cleanNoteInput({ completed: true }, { current: { ...open, completedAt: new Date() } })));
    assert.ok(fieldsOf(() => cleanNoteInput({ completed: 'yes' }, { current: open })).completed);
    assert.ok(fieldsOf(() => cleanNoteInput({ completed: true }, { current: { typeKey: 'note', title: 'T', body: 'B' } })).completed);
  });
  test('changing a done reminder into a note clears completedAt', () => {
    const done = { typeKey: 'reminder', title: '', body: 'x', eventDate: '2026-12-10', completedAt: new Date() };
    assert.equal(cleanNoteInput({ typeKey: 'note', title: 'T' }, { current: done }).completedAt, null);
  });
});

describe('replies and search helpers', () => {
  test('reply must have text', () => {
    assert.equal(fieldsOf(() => cleanReplyInput({ body: '  ' })).body, 'Please write something before replying.');
    assert.equal(cleanReplyInput({ body: 'ok' }).body, 'ok');
  });
  test('snippet centres on the match; regex is escaped', () => {
    const s = makeSnippet('word '.repeat(30) + 'papaitan is a stew', 'papa');
    assert.match(s, /papaitan/);
    assert.ok(s.startsWith('…'));
    assert.equal(new RegExp(escapeRegex('a.b(c'), 'i').test('xA.B(C'), true);
    assert.equal(new RegExp(escapeRegex('a.b'), 'i').test('axb'), false);
  });
});
