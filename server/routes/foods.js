// /api/foods (spec 06). Thin routes: parse, call the service, send JSON.
// Success shape: { ok: true, data }. Errors: see middleware/errorHandler.js.
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { notFound } from '../lib/errors.js';
import { OBJECT_ID } from '../lib/recordFields.js';
import * as foods from '../services/foodsService.js';

const router = Router();
// A malformed id is "not found", not a 500.
router.param('id', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Food not found'))));

// [NOMO-SECURITY] Always req.user.id. Never a userId from the body or query.
const uid = (req) => req.user.id;

// Static paths first, so they are not captured by /:id
router.get('/summary', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await foods.getFoodsSummary(uid(req)) });
}));

// ?search=&classification=&page=&limit=
router.get('/', asyncHandler(async (req, res) => {
  const { search, classification, page, limit } = req.query;
  res.json({ ok: true, data: await foods.listFoods(uid(req), { search, classification, page, limit }) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { food, created } = await foods.createFood(uid(req), req.body);
  res.status(created ? 201 : 200).json({ ok: true, data: food });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await foods.getFood(uid(req), req.params.id) });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await foods.updateFood(uid(req), req.params.id, req.body) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await foods.deleteFood(uid(req), req.params.id);
  res.status(204).end();
}));

export default router;
