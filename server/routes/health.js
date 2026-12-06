// [NOMO-TODO] Phase 11: extend health response with offline sync queue status.
import { Router } from 'express';
import { getConnectionState } from '../db/connect.js';

const router = Router();

// GET /api/health
// Returns live server status, database connection state and the current user.
// The frontend StatusPage polls this to confirm everything is wired end-to-end.
router.get('/', (req, res) => {
  res.json({
    ok:        true,
    server:    'running',
    database:  getConnectionState(),
    user:      req.user ?? null,   // Set by devAuthMiddleware (or real auth later)
    timestamp: new Date().toISOString(),
  });
});

export default router;
