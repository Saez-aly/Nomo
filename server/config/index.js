// [NOMO-CONFIG] Server configuration. All env vars are loaded and validated here.
// Every other server file imports from this module — never from dotenv directly.
import 'dotenv/config';

// [NOMO-SECURITY] Hard stop: refuse to start in production with dev auth enabled.
// Spec 21.1: "The backend must refuse to start in production if development
// authentication is enabled."
if (
  process.env.NODE_ENV === 'production' &&
  process.env.AUTH_MODE === 'development'
) {
  console.error(
    'FATAL: AUTH_MODE=development is not permitted in production. ' +
    'Set AUTH_MODE=production and configure real authentication.'
  );
  process.exit(1);
}

export const config = {
  port:     parseInt(process.env.PORT ?? '4000', 10),
  mongoUri: process.env.MONGODB_URI ?? '',
  nodeEnv:  process.env.NODE_ENV  ?? 'development',
  authMode: process.env.AUTH_MODE ?? 'development',
};
