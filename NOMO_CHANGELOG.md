# NOMO — CHANGELOG

## 2026-12-05 — Session 1

Added:

- NOMO_MASTER_SPEC.md populated with spec v0.
- NOMO_PROGRESS.md, NOMO_CHANGELOG.md, NOMO_DECISIONS.md, README.md.
- .env.example populated with env var names.
- src/config/nomo.ts — centralized config constants.
- [NOMO-*] markers in index.html, vite.config.ts, src/main.tsx,
  src/Message.tsx, src/App.tsx, src/index.css, src/App.css.

Changed:

- index.html title: "Vite + React + TS" -> "Nomo — Get to Nomo."

Known issues:

- src/App.tsx exports wrong component (Message instead of App). Fix pending.

# NOMO — CHANGELOG

## 2026-12-07 — Session 2

Added:

- server/index.js (Express app, DB connection, dev auth guard).
- src/styles/tokens.css (centralized design tokens for colors, typography, spacing).
- React Router setup in App.tsx (routes for /, /notes, /foods, etc.).
- TanStack Query provider in main.tsx.
- Layout components: AppShell.tsx, Sidebar.tsx, MobileNav.tsx (and CSS modules).
- Dashboard page and components: Greeting, CategoryCard, RecentNotes, UpcomingEvents, QuickReminders.
- ComingSoon placeholder page for unbuilt routes.

Changed:

- index.css global reset to use design tokens.
- main.tsx wrapped App in BrowserRouter and QueryClientProvider.

Fixed:

- src/App.tsx exports the correct App component now (was previously exporting Message).
- tokens.css postcss syntax error (stray pipe character).

Known issues:

- None blocking. Ready for Phase 3 (Notes CRUD).

## 2026-12-05 — Session 1

Added:

- NOMO_MASTER_SPEC.md populated with spec v0.
- NOMO_PROGRESS.md, NOMO_CHANGELOG.md, NOMO_DECISIONS.md, README.md.
- .env.example populated with env var names.
- src/config/nomo.ts — centralized config constants.
- [NOMO-*] markers in index.html, vite.config.ts, src/main.tsx,
  src/Message.tsx, src/App.tsx, src/index.css, src/App.css.

Changed:

- index.html title: "Vite + React + TS" -> "Nomo — Get to Nomo."

Known issues:

- src/App.tsx exports wrong component (Message instead of App). Fix pending.
