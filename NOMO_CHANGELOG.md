# NOMO — CHANGELOG

Newest first.

## 2026-12-09 — Session 4 (cleanup)

Removed:

- `tore -- .gitignore` — stray file containing saved git diff output.
- server/notes.js — unused duplicate of server/routes/notes.js.
- src/Message.tsx, src/App.css — unused starter files.
- src/pages/StatusPage.tsx — temporary Phase 1 check page, no longer routed.

Changed:

- NOMO_PROGRESS.md and NOMO_CHANGELOG.md rewritten (duplicated sections removed,
  Session 3 recorded).
- NOMO_DECISIONS.md: D-002, D-005, D-006, D-007 statuses updated.
- README.md: current status, scripts and test instructions.

Verified:

- 26/26 server tests pass (including live MongoDB Atlas); tsc and vite build clean.

## 2026-12-08 — Session 3 (Phase 3 Notes backend)

Added:

- server/models: Note.js, NoteRevision.js, NoteReply.js.
- server/services: notesService.js, noteValidation.js.
- server/routes/notes.js — /api/notes CRUD, search, summary, replies, revisions.
- server/config/notes.js — Notes limits and type-key rules.
- server/lib: asyncHandler.js, errors.js, snippet.js, tags.js.
- server/tests: helpers, HTTP and service tests; `npm run test:server` script.

Changed:

- server/index.js registers /api/notes.
- server/middleware/errorHandler.js handles JSON parse, validation, cast and
  duplicate-key errors with per-field messages.

## 2026-12-07 — Session 2 (Phases 1 & 2)

Added:

- server/index.js (Express app, DB connection, dev auth guard).
- src/styles/tokens.css (design tokens for colors, typography, spacing).
- React Router setup in App.tsx (routes for /, /notes, /foods, etc.).
- TanStack Query provider in main.tsx.
- Layout components: AppShell, Sidebar, MobileNav (and CSS modules).
- Dashboard page and components: Greeting, CategoryCard, RecentNotes,
  UpcomingEvents, QuickReminders.
- ComingSoon placeholder page for unbuilt routes.

Changed:

- index.css global reset uses design tokens.
- main.tsx wraps App in BrowserRouter and QueryClientProvider.
- Moved project docs out of public/ to the project root.

Fixed:

- src/App.tsx now exports App (was exporting Message).
- tokens.css syntax error (stray pipe character).

## 2026-12-05 — Session 1

Added:

- NOMO_MASTER_SPEC.md populated with spec v0.
- NOMO_PROGRESS.md, NOMO_CHANGELOG.md, NOMO_DECISIONS.md, README.md.
- .env.example populated with env var names.
- src/config/nomo.ts — centralized config constants.
- [NOMO-*] markers in index.html, vite.config.ts and src files.

Changed:

- index.html title: "Vite + React + TS" -> "Nomo — Get to Nomo."
