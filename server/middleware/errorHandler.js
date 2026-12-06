// [NOMO-CHANGEPOINT] Extend with more error types (Mongoose validation,
// duplicate key, etc.) as more data models are added in later phases.

/**
 * Express global error handler. Must be registered LAST (after all routes).
 * Signature must have 4 parameters for Express to treat it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const status  = err.status ?? err.statusCode ?? 500;
  const message = err.message ?? 'Internal server error';

  // Always log on the server side.
  console.error(`[ERROR] ${req.method} ${req.url} → ${status}: ${message}`);
  if (status === 500) console.error(err.stack);

  res.status(status).json({
    ok: false,
    error: {
      message,
      // Only expose the stack trace in development to avoid leaking internals.
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
}
