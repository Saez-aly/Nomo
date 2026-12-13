// /api/images (D-013): own pictures. POST takes the raw picture bytes (not JSON);
// GET serves one back to its owner.
import express, { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { notFound } from '../lib/errors.js';
import { OBJECT_ID } from '../lib/recordFields.js';
import { IMAGE_LIMITS } from '../config/images.js';
import * as images from '../services/imagesService.js';

const router = Router();
router.param('id', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Picture not found'))));

// [NOMO-SECURITY] Always req.user.id. Never a userId from the body or query.
const uid = (req) => req.user.id;

// Any declared type is read as bytes; the service checks what the bytes really are.
router.post('/', express.raw({ type: () => true, limit: IMAGE_LIMITS.maxBytes }), asyncHandler(async (req, res) => {
  res.status(201).json({ ok: true, data: await images.saveImage(uid(req), req.body) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const img = await images.getImage(uid(req), req.params.id);
  // A picture never changes once saved (a new one gets a new id), so the
  // browser may keep it. [NOMO-OFFLINE] Phase 11: the service worker caches these.
  res.set({
    'Content-Type': img.contentType,
    'Content-Length': String(img.size),
    'Cache-Control': 'private, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(img.data);
}));

export default router;
