// /api/notes. Thin routes: parse, call the service, send JSON.
// Success shape: { ok: true, data }. Errors: see middleware/errorHandler.js.
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { notFound } from '../lib/errors.js';
import * as notes from '../services/notesService.js';

const router = Router();
const OBJECT_ID = /^[a-f\d]{24}$/i;

// A malformed id is "not found", not a 500.
router.param('id', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Note not found'))));
router.param('replyId', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Reply not found'))));

// [NOMO-SECURITY] Always req.user.id. Never a userId from the body or query.
const uid = (req) => req.user.id;

// Static paths first, so they are not captured by /:id
router.get('/summary', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.getSummary(uid(req)) });
}));

// Quick Reminders: ?from=YYYY-MM-DD&includeCompleted=true&limit=10
router.get('/reminders', asyncHandler(async (req, res) => {
  const { from, includeCompleted, limit } = req.query;
  res.json({
    ok: true,
    data: await notes.listReminders(uid(req), { from, includeCompleted: includeCompleted === 'true', limit }),
  });
}));

router.get('/search', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.searchNotes(uid(req), req.query.q, parseInt(req.query.limit, 10) || 10) });
}));

router.get('/', asyncHandler(async (req, res) => {
  const { search, typeKey, tag, page, limit } = req.query;
  res.json({ ok: true, data: await notes.listNotes(uid(req), { search, typeKey, tag, page, limit }) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { note, created } = await notes.createNote(uid(req), req.body);
  res.status(created ? 201 : 200).json({ ok: true, data: note });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.getNote(uid(req), req.params.id) });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.updateNote(uid(req), req.params.id, req.body) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await notes.deleteNote(uid(req), req.params.id);
  res.status(204).end();
}));

router.get('/:id/replies', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.listReplies(uid(req), req.params.id) });
}));

router.post('/:id/replies', asyncHandler(async (req, res) => {
  res.status(201).json({ ok: true, data: await notes.addReply(uid(req), req.params.id, req.body) });
}));

router.delete('/:id/replies/:replyId', asyncHandler(async (req, res) => {
  await notes.deleteReply(uid(req), req.params.id, req.params.replyId);
  res.status(204).end();
}));

router.get('/:id/revisions', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await notes.listRevisions(uid(req), req.params.id) });
}));

export default router;