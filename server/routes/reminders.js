// /api/reminders. Thin routes: parse, call the service, send JSON.
// Success shape: { ok: true, data }. Errors: see middleware/errorHandler.js.
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { notFound } from '../lib/errors.js';
import * as reminders from '../services/remindersService.js';

const router = Router();
const OBJECT_ID = /^[a-f\d]{24}$/i;
router.param('id', (_req, _res, next, id) => (OBJECT_ID.test(id) ? next() : next(notFound('Reminder not found'))));

// [NOMO-SECURITY] Always req.user.id. Never a userId from the body or query.
const uid = (req) => req.user.id;

// ?from=YYYY-MM-DD&includeCompleted=true&limit=10
router.get('/', asyncHandler(async (req, res) => {
  const { from, includeCompleted, limit } = req.query;
  res.json({ ok: true, data: await reminders.listReminders(uid(req), { from, includeCompleted: includeCompleted === 'true', limit }) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { reminder, created } = await reminders.createReminder(uid(req), req.body);
  res.status(created ? 201 : 200).json({ ok: true, data: reminder });
}));

// Body: any of { text, date, completed }
router.patch('/:id', asyncHandler(async (req, res) => {
  res.json({ ok: true, data: await reminders.updateReminder(uid(req), req.params.id, req.body) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await reminders.deleteReminder(uid(req), req.params.id);
  res.status(204).end();
}));

export default router;
