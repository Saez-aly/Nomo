// [NOMO-SECURITY] Development-only identity. NEVER reaches production.
// Spec 21.1: "implement a development-only access mode with a local mock
// development identity for testing."
//
// [NOMO-CHANGEPOINT] Phase 13: replace this entire file with real
// JWT/session authentication middleware.
import { config } from '../config/index.js';

// [NOMO-CONFIG] Change name and email freely during development.
// Keep userId stable so dev-created records stay consistent across restarts.
const DEV_USER = {
  id:    'dev-user-001',
  name:  'Dev User',
  email: 'dev@nomo.local',
  role:  'owner',
};

export function devAuthMiddleware(req, _res, next) {
  if (config.authMode !== 'development') {
    const err = new Error(
      'No authentication middleware configured. ' +
      'Set AUTH_MODE=development or implement Phase 13 auth.'
    );
    err.status = 500;
    return next(err);
  }

  // Attach the mock user so every route handler can read req.user.
  // Spec 16: every query must be scoped to req.user.id.
  req.user = DEV_USER;
  next();
}
