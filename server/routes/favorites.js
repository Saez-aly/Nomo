// /api/favorites (spec 07). Thin routes: parse, call the service, send JSON.
// Success shape: { ok: true, data }. Errors: see middleware/errorHandler.js.
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { notFound } from '../lib/errors.js';
import { OBJECT_ID } from '../lib/recordFields.js';
import * as favorites from '../services/favoritesService.js';

const router = Router();
router.param('id', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Favorite not found'))));

// [NOMO-SECURITY] Always req.user.id. Never a userId from the body or query.
const uid = (req) => req.user.id;

router.get('/summary', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await favorites.getFavoritesSummary(uid(req)) });
}));

// ?search=&tag=&category=&foodId=&page=&limit=
router.get('/', asyncHandler(async (req, res) => {
  const { search, tag, category, foodId, page, limit } = req.query;
  res.json({ ok: true, data: await favorites.listFavorites(uid(req), { search, tag, category, foodId, page, limit }) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { favorite, created } = await favorites.createFavorite(uid(req), req.body);
  res.status(created ? 201 : 200).json({ ok: true, data: favorite });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await favorites.getFavorite(uid(req), req.params.id) });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await favorites.updateFavorite(uid(req), req.params.id, req.body) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await favorites.deleteFavorite(uid(req), req.params.id);
  res.status(204).end();
}));

export default router;
