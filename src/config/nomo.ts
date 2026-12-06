// [NOMO-CONFIG] Centralized Nomo constants.
export const APP_NAME = 'Nomo';
export const APP_TAGLINE = 'Get to Nomo.';

// [NOMO-CONFIG] Base URL for backend. Dev proxy wired in Step 3.
export const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

// [NOMO-CHANGEPOINT] Default theme tokens. Real theming in Phase 2/9.
export const DEFAULT_THEME_TOKENS = {
  background: 'warm-cream',
  accent: 'dusty-rose',
  mode: 'light' as const,
} as const;