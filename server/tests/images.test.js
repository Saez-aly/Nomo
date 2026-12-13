// Own pictures (D-013): type sniffing, imageUrl rules, HTTP errors, and a DB
// round-trip incl. "only your own picture". Runs against YOUR dev MongoDB with
// throw-away users and cleans up; the DB part is skipped when MONGODB_URI is missing.
import 'dotenv/config';
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import { sniffImageType } from '../services/imagesService.js';
import { cleanFoodInput } from '../services/foodsService.js';
import { cleanFavoriteInput } from '../services/favoritesService.js';

process.env.AUTH_MODE = 'development';
process.env.NODE_ENV = 'development';

const fieldsOf = (fn) => { try { fn(); } catch (e) { return e.fields; } return null; };
// Smallest valid-looking headers; the server only reads the first bytes.
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(60, 1)]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(60, 1)]);
const ID = 'a'.repeat(24);

describe('validation', () => {
  test('type comes from the bytes: JPEG/PNG/WebP only', () => {
    assert.equal(sniffImageType(JPEG), 'image/jpeg');
    assert.equal(sniffImageType(PNG), 'image/png');
    assert.equal(sniffImageType(Buffer.from('RIFF0000WEBPVP8 ')), 'image/webp');
    assert.equal(sniffImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>')), null);
    assert.equal(sniffImageType(Buffer.from('GIF89a00000000')), null);
    assert.equal(sniffImageType(Buffer.alloc(3)), null);
  });
  test('imageUrl: web link or own picture path; nothing else', () => {
    assert.equal(cleanFoodInput({ name: 'x', imageUrl: `/api/images/${ID}` }).imageUrl, `/api/images/${ID}`);
    assert.equal(cleanFavoriteInput({ name: 'x', category: 'food', imageUrl: ` /api/images/${ID} ` }).imageUrl, `/api/images/${ID}`);
    assert.equal(cleanFoodInput({ name: 'x', imageUrl: 'https://a.example/p.jpg' }).imageUrl, 'https://a.example/p.jpg');
    for (const bad of ['/api/images/zzz', '/api/notes/' + ID, `/api/images/${ID}/x`, 'data:image/png;base64,AAAA', '//evil.example/a.jpg']) {
      assert.ok(fieldsOf(() => cleanFoodInput({ name: 'x', imageUrl: bad })).imageUrl, bad);
    }
  });
});

describe('http', () => {
  let server, base;
  before(async () => {
    const { devAuthMiddleware } = await import('../middleware/devAuth.js');
    const { errorHandler } = await import('../middleware/errorHandler.js');
    const { default: images } = await import('../routes/images.js');
    const app = express();
    app.use(express.json());
    app.use(devAuthMiddleware);
    app.use('/api/images', images);
    app.use(errorHandler);
    await new Promise((r) => { server = app.listen(0, r); });
    base = `http://127.0.0.1:${server.address().port}/api`;
  });
  after(() => server?.close());
  const post = (body, type = 'image/jpeg') => fetch(base + '/images', { method: 'POST', headers: { 'Content-Type': type }, body });

  test('wrong kind, empty and too big are refused; bad id is 404', async () => {
    assert.equal((await post(Buffer.from('<svg/>0000000000'), 'image/svg+xml')).status, 415);
    assert.equal((await post(Buffer.from('not a picture at all'))).status, 415);
    assert.equal((await post(Buffer.alloc(0))).status, 400);
    const big = await post(Buffer.concat([JPEG, Buffer.alloc(1_600_000)]));
    assert.equal(big.status, 413);
    assert.equal((await big.json()).error.message, 'That is too big to send.');
    assert.equal((await fetch(base + '/images/zzz')).status, 404);
  });
});

const SKIP = !process.env.MONGODB_URI && 'MONGODB_URI not set';
const A = 'nomo-test-image-A';
const B = 'nomo-test-image-B';

describe('database', () => {
  let images, foods, favorites, Image, Food, Favorite;
  before(async () => {
    if (SKIP) return;
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    images = await import('../services/imagesService.js');
    foods = await import('../services/foodsService.js');
    favorites = await import('../services/favoritesService.js');
    ({ Image } = await import('../models/Image.js'));
    ({ Food } = await import('../models/Food.js'));
    ({ Favorite } = await import('../models/Favorite.js'));
  });
  after(async () => {
    if (SKIP || !Image) return;
    for (const M of [Image, Food, Favorite]) await M.deleteMany({ userId: { $in: [A, B] } });
    await mongoose.disconnect();
  });

  test('save, read back, and only its owner sees it', { skip: SKIP }, async () => {
    const pic = await images.saveImage(A, PNG);
    assert.match(pic.url, /^\/api\/images\/[a-f\d]{24}$/);
    const got = await images.getImage(A, pic.id);
    assert.equal(got.contentType, 'image/png');
    assert.ok(Buffer.from(got.data).equals(PNG));
    await assert.rejects(images.getImage(B, pic.id), (e) => e.status === 404);
  });

  test('a record may use only its own user\'s picture', { skip: SKIP }, async () => {
    const pic = await images.saveImage(A, JPEG);
    const { food } = await foods.createFood(A, { name: 'Her pasta', classifications: ['personally_created'], imageUrl: pic.url });
    assert.equal(food.imageUrl, pic.url);
    // Favorite made from that food shares the picture.
    const { favorite } = await favorites.createFavorite(A, { name: 'Her pasta', category: 'food', imageUrl: pic.url, foodId: food.id });
    assert.equal(favorite.imageUrl, pic.url);
    // Someone else's (or a missing) picture is refused, on create and update.
    await assert.rejects(foods.createFood(B, { name: 'x', imageUrl: pic.url }), (e) => e.status === 400 && !!e.fields?.imageUrl);
    await assert.rejects(foods.updateFood(A, food.id, { imageUrl: `/api/images/${'0'.repeat(24)}` }), (e) => !!e.fields?.imageUrl);
    // Unchanged picture is not re-checked; switching to a web link or none is fine.
    assert.equal((await foods.updateFood(A, food.id, { name: 'Her pasta 2', imageUrl: pic.url })).name, 'Her pasta 2');
    assert.equal((await foods.updateFood(A, food.id, { imageUrl: '' })).imageUrl, '');
  });
});
