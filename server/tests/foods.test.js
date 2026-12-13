// Foods (Phase 4): validation, HTTP error paths, and a DB round-trip incl. note links.
// The DB part runs against YOUR dev MongoDB with throw-away users and cleans up;
// it is skipped when MONGODB_URI is missing.
import 'dotenv/config';
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { cleanFoodInput } from '../services/foodsService.js';

process.env.AUTH_MODE = 'development';
process.env.NODE_ENV = 'development';

const fieldsOf = (fn) => { try { fn(); } catch (e) { return e.fields; } return null; };

describe('validation', () => {
  test('needs a name; text is tidied; lists drop blank rows', () => {
    assert.equal(fieldsOf(() => cleanFoodInput({})).name, 'Please add the food name.');
    const f = cleanFoodInput({
      name: '  Papaitan ', preferences: ' Extra bile\r\nvery hot ', ingredients: [' goat ', '', 'bile'],
      recipeSteps: ['Boil', '  '], classifications: ['favorite', 'craving'],
    });
    assert.equal(f.name, 'Papaitan');
    assert.equal(f.preferences, 'Extra bile\nvery hot');
    assert.deepEqual(f.ingredients, ['goat', 'bile']);
    assert.deepEqual(f.recipeSteps, ['Boil']);
    assert.deepEqual(f.classifications, ['craving', 'favorite']); // config order
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', classifications: ['homemade'] })).classifications); // removed kind
    const order = cleanFoodInput({ name: 'Chickenjoy', classifications: ['order_preference'], orderPreferences: [' spicy ', '', 'no ice'] });
    assert.deepEqual(order.classifications, ['order_preference']);
    assert.deepEqual(order.orderPreferences, ['spicy', 'no ice']);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', orderPreferences: ['a'.repeat(61)] })).orderPreferences);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', orderPreferences: Array(21).fill('a') })).orderPreferences);
    const dislike = cleanFoodInput({ name: 'Durian', classifications: ['disliked'], whyDislikes: ' The smell\r\n' });
    assert.equal(dislike.whyDislikes, 'The smell');
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', whyDislikes: 'a'.repeat(1001) })).whyDislikes);
    assert.equal(cleanFoodInput({ name: 'x', classifications: ['personally_created'], inspoFood: ' Ube cheesecake ' }).inspoFood, 'Ube cheesecake');
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', inspoFood: 'a'.repeat(121) })).inspoFood);
  });
  test('links: http/https only; blank clears', () => {
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', imageUrl: 'javascript:alert(1)' })).imageUrl);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', recipeSourceUrl: 'data:text/html,hi' })).recipeSourceUrl);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', seenUrl: 'javascript:alert(1)' })).seenUrl);
    assert.equal(cleanFoodInput({ name: 'x', classifications: ['wants_to_try'], seenUrl: 'https://www.tiktok.com/@a/video/1' }).seenUrl, 'https://www.tiktok.com/@a/video/1');
    assert.equal(cleanFoodInput({ name: 'x', imageUrl: 'https://img.example.com/a.jpg' }).imageUrl, 'https://img.example.com/a.jpg');
    assert.equal(cleanFoodInput({ imageUrl: '' }, { current: { name: 'x' } }).imageUrl, '');
  });
  test('unknown kinds, bad ids and over-long text are refused', () => {
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', classifications: ['yummy'] })).classifications);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', sourceNoteId: 'nope' })).sourceNoteId);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x'.repeat(121) })).name);
    assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', ingredients: ['a'.repeat(201)] })).ingredients);
    assert.equal(cleanFoodInput({ name: 'x', sourceNoteId: null }).sourceNoteId, null);
  });
  test('only whitelisted fields come back', () => {
    // D-012: description, taste, texture and tags are no longer food fields.
    const f = cleanFoodInput({
      name: 'x', userId: 'evil', createdAt: '2000-01-01', sourceNote: { id: 'x' },
      description: 'd', taste: 't', texture: 't', tags: ['a'],
    });
    assert.deepEqual(Object.keys(f), ['name']);
  });
  test('update: only sent fields are checked', () => {
    assert.deepEqual(cleanFoodInput({ preferences: 'sour' }, { current: { name: 'x' } }), { preferences: 'sour' });
    assert.ok(fieldsOf(() => cleanFoodInput({ name: '  ' }, { current: { name: 'x' } })).name);
  });
});

describe('http', () => {
  let server, base;
  before(async () => {
    const { devAuthMiddleware } = await import('../middleware/devAuth.js');
    const { errorHandler } = await import('../middleware/errorHandler.js');
    const { default: foods } = await import('../routes/foods.js');
    const { default: notes } = await import('../routes/notes.js');
    const app = express();
    app.use(express.json());
    app.use(devAuthMiddleware);
    app.use('/api/foods', foods);
    app.use('/api/notes', notes);
    app.use(errorHandler);
    await new Promise((r) => { server = app.listen(0, r); });
    base = `http://127.0.0.1:${server.address().port}/api`;
  });
  after(() => server?.close());
  const send = (path, method, body) =>
    fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

  test('malformed id is 404; empty create and bad filter are 400', async () => {
    for (const m of ['GET', 'PATCH', 'DELETE']) assert.equal((await send('/foods/zzz', m, m === 'PATCH' ? {} : undefined)).status, 404);
    assert.equal((await send('/notes/zzz/linked', 'GET')).status, 404);
    const c = await send('/foods', 'POST', {});
    assert.equal(c.status, 400);
    assert.equal(c.json.error.fields.name, 'Please add the food name.');
    assert.equal((await send('/foods?classification=yummy', 'GET')).status, 400);
  });
});

const SKIP = !process.env.MONGODB_URI && 'MONGODB_URI not set';
const A = 'nomo-test-food-A';
const B = 'nomo-test-food-B';

describe('database', () => {
  let svc, links, Food, Note;
  before(async () => {
    if (SKIP) return;
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    svc = await import('../services/foodsService.js');
    links = await import('../services/linksService.js');
    ({ Food } = await import('../models/Food.js'));
    ({ Note } = await import('../models/Note.js'));
    await Food.syncIndexes();
  });
  after(async () => {
    if (SKIP || !Food) return;
    await Food.deleteMany({ userId: { $in: [A, B] } });
    await Note.deleteMany({ userId: { $in: [A, B] } });
    await mongoose.disconnect();
  });

  test('create, read, list filters, summary, update, delete, user-scoped', { skip: SKIP }, async () => {
    const mk = (input) => svc.createFood(A, input).then((r) => r.food);
    const soup = await mk({ name: 'Papaitan', classifications: ['craving'], preferences: 'Extra bile', ingredients: ['goat'] });
    const cake = await mk({ name: 'Cheesecake', classifications: ['favorite', 'craving'], place: 'Cheesecake Factory' });

    assert.deepEqual((await svc.getFood(A, soup.id)).ingredients, ['goat']);
    assert.deepEqual((await svc.listFoods(A)).items.map((f) => f.id), [cake.id, soup.id]); // newest first
    assert.deepEqual((await svc.listFoods(A, { classification: 'favorite' })).items.map((f) => f.id), [cake.id]);
    assert.deepEqual((await svc.listFoods(A, { search: 'extra BILE' })).items.map((f) => f.id), [soup.id]); // preferences
    assert.deepEqual((await svc.listFoods(A, { search: 'GOAT' })).items.map((f) => f.id), [soup.id]);
    const meal = await mk({ name: 'Chickenjoy', classifications: ['order_preference'], orderPreferences: ['spicy', 'no ice'] });
    assert.deepEqual((await svc.getFood(A, meal.id)).orderPreferences, ['spicy', 'no ice']);
    assert.deepEqual((await svc.listFoods(A, { search: 'NO ICE' })).items.map((f) => f.id), [meal.id]);
    await svc.deleteFood(A, meal.id);
    const durian = await mk({ name: 'Durian', classifications: ['disliked'], whyDislikes: 'The smell' });
    assert.equal((await svc.getFood(A, durian.id)).whyDislikes, 'The smell');
    assert.deepEqual((await svc.listFoods(A, { search: 'smell' })).items.map((f) => f.id), [durian.id]);
    await svc.deleteFood(A, durian.id);
    const mine = await mk({ name: 'Her pasta', classifications: ['personally_created'], inspoFood: 'Carbonara' });
    assert.equal((await svc.getFood(A, mine.id)).inspoFood, 'Carbonara');
    assert.deepEqual((await svc.listFoods(A, { search: 'carbonara' })).items.map((f) => f.id), [mine.id]);
    await svc.deleteFood(A, mine.id);
    const seen = await mk({ name: 'Cloud bread', classifications: ['wants_to_try'], seenUrl: 'https://www.tiktok.com/@a/video/1' });
    assert.equal((await svc.getFood(A, seen.id)).seenUrl, 'https://www.tiktok.com/@a/video/1');
    await svc.deleteFood(A, seen.id);
    assert.deepEqual((await svc.listFoods(A, { search: 'factory' })).items.map((f) => f.id), [cake.id]);
    assert.deepEqual(await svc.getFoodsSummary(A), { total: 2, byKey: { craving: 2, favorite: 1 } });

    const upd = await svc.updateFood(A, soup.id, { preferences: 'Very hot', classifications: [] });
    assert.equal(upd.preferences, 'Very hot');
    assert.deepEqual(upd.classifications, []);
    assert.equal(upd.name, 'Papaitan'); // untouched

    // Another user sees nothing and can change nothing.
    assert.equal((await svc.listFoods(B)).total, 0);
    await assert.rejects(svc.getFood(B, soup.id), (e) => e.status === 404);
    await assert.rejects(svc.updateFood(B, soup.id, { name: 'hacked' }), (e) => e.status === 404);
    await assert.rejects(svc.deleteFood(B, soup.id), (e) => e.status === 404);

    await svc.deleteFood(A, cake.id);
    assert.equal((await svc.getFoodsSummary(A)).total, 1);
  });

  test('source note link: own notes only, listed on the note, kept when the note is deleted', { skip: SKIP }, async () => {
    const note = await Note.create({ userId: A, title: 'She wants papaitan', body: 'Craving it again', originalText: 'Craving it again' });
    const other = await Note.create({ userId: B, title: 'B note', body: 'x', originalText: 'x' });

    const { food } = await svc.createFood(A, { name: 'Papaitan', sourceNoteId: String(note._id) });
    assert.deepEqual(food.sourceNote, { id: String(note._id), label: 'She wants papaitan' });

    // Linking to someone else's note looks exactly like a missing note.
    await assert.rejects(svc.createFood(A, { name: 'x', sourceNoteId: String(other._id) }), (e) => e.status === 400 && !!e.fields?.sourceNoteId);

    assert.deepEqual(await links.listLinkedToNote(A, note._id), { foods: [{ id: food.id, name: 'Papaitan' }], favorites: [] });
    await assert.rejects(links.listLinkedToNote(B, note._id), (e) => e.status === 404);

    assert.equal((await svc.updateFood(A, food.id, { sourceNoteId: null })).sourceNote, null);
    await svc.updateFood(A, food.id, { sourceNoteId: String(note._id) });

    await Note.deleteOne({ _id: note._id });
    assert.equal((await svc.getFood(A, food.id)).sourceNote.id, String(note._id)); // D-011 pick 3

    // The edit form sends the same (now dangling) link back: the edit must still save.
    const edited = await svc.updateFood(A, food.id, { preferences: 'bitter', sourceNoteId: String(note._id) });
    assert.equal(edited.preferences, 'bitter');
    assert.equal(edited.sourceNote.id, String(note._id));
    // Re-linking to a note that is gone is still refused.
    await svc.updateFood(A, food.id, { sourceNoteId: null });
    await assert.rejects(svc.updateFood(A, food.id, { sourceNoteId: String(note._id) }), (e) => e.status === 400 && !!e.fields?.sourceNoteId);
  });

  test('retrying a create with the same clientId makes one food', { skip: SKIP }, async () => {
    const input = { name: 'Once', clientId: 'test-food-client-1' };
    const [a, b] = await Promise.all([svc.createFood(A, input), svc.createFood(A, input)]);
    assert.equal(a.food.id, b.food.id);
    assert.equal(await Food.countDocuments({ userId: A, clientId: 'test-food-client-1' }), 1);
  });
});
