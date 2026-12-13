// [NOMO-CHANGEPOINT] Extend with more error types as more data models are added in later phases.
//
// Phase 3 additions: malformed JSON, Mongoose validation/cast/duplicate-key errors,
// and per-field messages (err.fields) so the UI can show errors under inputs.

/**
 * Express global error handler. Must be registered LAST (after all routes).
 * Signature must have 4 parameters for Express to treat it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status  = err.status ?? err.statusCode ?? 500;
  let message = err.message ?? 'Internal server error';
  let fields  = err.fields;

  if (err.type === 'entity.too.large') {
    status = 413;
    message = 'That is too big to send.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON.';
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Please fix the highlighted fields.';
    fields = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid value.';
  } else if (err.code === 11000) {
    status = 409;
    message = 'That record already exists.';
  }

  // Always log on the server side.
  console.error(`[ERROR] ${req.method} ${req.url} → ${status}: ${message}`);
  if (status >= 500) console.error(err.stack);

  const isDev = process.env.NODE_ENV === 'development';
  res.status(status).json({
    ok: false,
    error: {
      // [NOMO-SECURITY] Do not leak internal messages for 500s outside development.
      message: status >= 500 && !isDev ? 'Internal server error' : message,
      ...(fields && { fields }),
      // Only expose the stack trace in development to avoid leaking internals.
      ...(isDev && { stack: err.stack }),
    },
  });
}