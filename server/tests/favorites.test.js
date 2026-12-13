// Favorites (Phase 4): validation, HTTP error paths, and a DB round-trip incl.
// food and note links. The DB part uses throw-away users and cleans up; it is
// skipped when MONGODB_URI is missing.
import 'dotenv/config';
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { cleanFavoriteInput } from '../services/favoritesService.js';

process.env.AUTH_MODE = 'development';
process.env.NODE_ENV = 'development';

const fieldsOf = (fn) => { try { fn(); } catch (e) { return e.fields; } return null; };

describe('validation', () => {
  test('needs a name and a known category', () => {
    const e = fieldsOf(() => cleanFavoriteInput({}));
    assert.equal(e.name, 'Please add a name.');
    assert.equal(e.category, 'Choose a category.');
    assert.ok(fieldsOf(() => cleanFavoriteInput({ name: 'Peonies', category: 'weapons' })).category);
    assert.deepEqual(cleanFavoriteInput({ name: ' Peonies ', category: 'Flowers' }), { name: 'Peonies', category: 'flowers' });
  });
  test('image link http/https only; food and note ids must look like ids', () => {
    assert.ok(fieldsOf(() => cleanFavoriteInput({ name: 'x', category: 'other', imageUrl: 'file:///etc/passwd' })).imageUrl);
    assert.ok(fieldsOf(() => cleanFavoriteInput({ name: 'x', category: 'other', foodId: 42 })).foodId);
    assert.ok(fieldsOf(() => cleanFavoriteInput({ name: 'x', category: 'other', sourceNoteId: 'abc' })).sourceNoteId);
  });
  test('only whitelisted fields come back', () => {
    const f = cleanFavoriteInput({ name: 'x', category: 'other', userId: 'evil', food: { id: 'x' } });
    assert.deepEqual(Object.keys(f).sort(), ['category', 'name']);
  });
});

describe('http', () => {
  let server, base;
  before(async () => {
    const { devAuthMiddleware } = await import('../middleware/devAuth.js');
    const { errorHandler } = await import('../middleware/errorHandler.js');
    const { default: router } = await import('../routes/favorites.js');
    const app = express();
    app.use(express.json());
    app.use(devAuthMiddleware);
    app.use('/api/favorites', router);
    app.use(errorHandler);
    await new Promise((r) => { server = app.listen(0, r); });
    base = `http://127.0.0.1:${server.address().port}/api/favorites`;
  });
  after(() => server?.close());
  const send = (path, method, body) =>
    fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

  test('malformed id is 404; bad filters and empty create are 400', async () => {
    assert.equal((await send('/zzz', 'GET')).status, 404);
    assert.equal((await send('/zzz', 'DELETE')).status, 404);
    assert.equal((await send('?category=weapons', 'GET')).status, 400);
    assert.equal((await send('?foodId=nope', 'GET')).status, 400);
    const c = await send('', 'POST', { name: 'x' });
    assert.equal(c.status, 400);
    assert.equal(c.json.error.fields.category, 'Choose a category.');
  });
});

const SKIP = !process.env.MONGODB_URI && 'MONGODB_URI not set';
const A = 'nomo-test-fav-A';
const B = 'nomo-test-fav-B';

describe('database', () => {
  let svc, foods, links, Favorite, Food, Note;
  before(async () => {
    if (SKIP) return;
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    svc = await import('../services/favoritesService.js');
    foods = await import('../services/foodsService.js');
    links = await import('../services/linksService.js');
    ({ Favorite } = await import('../models/Favorite.js'));
    ({ Food } = await import('../models/Food.js'));
    ({ Note } = await import('../models/Note.js'));
    await Favorite.syncIndexes();
  });
  after(async () => {
    if (SKIP || !Favorite) return;
    await Favorite.deleteMany({ userId: { $in: [A, B] } });
    await Food.deleteMany({ userId: { $in: [A, B] } });
    await Note.deleteMany({ userId: { $in: [A, B] } });
    await mongoose.disconnect();
  });

  test('create, list by category, summary, update, delete, user-scoped', { skip: SKIP }, async () => {
    const peony = (await svc.createFavorite(A, { name: 'Peonies', category: 'flowers', tags: ['Pink'] })).favorite;
    const film = (await svc.createFavorite(A, { name: 'Amélie', category: 'movies', whyLikes: 'The colours' })).favorite;

    assert.deepEqual((await svc.listFavorites(A, { category: 'flowers' })).items.map((f) => f.id), [peony.id]);
    assert.deepEqual((await svc.listFavorites(A, { tag: 'pink' })).items.map((f) => f.id), [peony.id]);
    assert.deepEqual((await svc.listFavorites(A, { search: 'colours' })).items.map((f) => f.id), [film.id]);
    assert.deepEqual(await svc.getFavoritesSummary(A), { total: 2, byKey: { flowers: 1, movies: 1 } });

    const upd = await svc.updateFavorite(A, peony.id, { dislikes: 'Lilies', category: 'other' });
    assert.equal(upd.dislikes, 'Lilies');
    assert.equal(upd.category, 'other');

    assert.equal((await svc.listFavorites(B)).total, 0);
    await assert.rejects(svc.getFavorite(B, peony.id), (e) => e.status === 404);
    await assert.rejects(svc.updateFavorite(B, peony.id, { name: 'hacked' }), (e) => e.status === 404);
    await assert.rejects(svc.deleteFavorite(B, peony.id), (e) => e.status === 404);

    await svc.deleteFavorite(A, film.id);
    assert.equal((await svc.getFavoritesSummary(A)).total, 1);
  });

  test('food link: own foods only, list by foodId, kept when the food is deleted', { skip: SKIP }, async () => {
    const { food } = await foods.createFood(A, { name: 'Cheesecake' });
    const { food: otherFood } = await foods.createFood(B, { name: 'B food' });

    const { favorite } = await svc.createFavorite(A, { name: 'Cheesecake', category: 'food', foodId: food.id });
    assert.deepEqual(favorite.food, { id: food.id, label: 'Cheesecake' });
    assert.deepEqual((await svc.listFavorites(A, { foodId: food.id })).items.map((f) => f.id), [favorite.id]);

    await assert.rejects(svc.createFavorite(A, { name: 'x', category: 'food', foodId: otherFood.id }), (e) => e.status === 400 && !!e.fields?.foodId);

    await foods.deleteFood(A, food.id);
    assert.equal((await svc.getFavorite(A, favorite.id)).food.id, food.id); // D-011 pick 3

    // Editing with the same (now dangling) food link still saves.
    const edited = await svc.updateFavorite(A, favorite.id, { dislikes: 'Too sweet', foodId: food.id });
    assert.equal(edited.dislikes, 'Too sweet');
    assert.equal(edited.food.id, food.id);
  });

  test('source note link shows on the note', { skip: SKIP }, async () => {
    const note = await Note.create({ userId: A, title: '', body: 'She loves peonies', originalText: 'She loves peonies' });
    const { favorite } = await svc.createFavorite(A, { name: 'Peonies', category: 'flowers', sourceNoteId: String(note._id) });
    assert.equal(favorite.sourceNote.label, 'She loves peonies'); // untitled note → start of its text
    assert.deepEqual((await links.listLinkedToNote(A, note._id)).favorites, [{ id: favorite.id, name: 'Peonies', category: 'flowers' }]);
  });

  test('retrying a create with the same clientId makes one favorite', { skip: SKIP }, async () => {
    const input = { name: 'Once', category: 'other', clientId: 'test-fav-client-1' };
    const [a, b] = await Promise.all([svc.createFavorite(A, input), svc.createFavorite(A, input)]);
    assert.equal(a.favorite.id, b.favorite.id);
  });
});
