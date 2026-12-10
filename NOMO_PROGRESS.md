# NOMO — DEVELOPMENT PROGRESS

**Last updated:** 2026-12-10
**Current phase:** PHASE 3 — Notes (built; awaiting manual check; images = Phase 3C)

## Session 1 — 2026-12-05
Objective: 00.2 Documentation + 00.3 Customization markers.

Completed:
- Codebase inspection (Vite 4.1, React 18.2, TS 4.9, strict mode).
- Populated NOMO_MASTER_SPEC.md, NOMO_PROGRESS.md, NOMO_CHANGELOG.md,
  NOMO_DECISIONS.md, README.md, .env.example.
- Added [NOMO-*] markers across the starter files.
- Created src/config/nomo.ts.

## Session 2 — 2026-12-07
Objective: Phase 1 (Foundation) + Phase 2 (Design System & Dashboard).

Completed:
- Phase 1: fixed App.tsx export bug; Express server (server/index.js) with
  dotenv, cors, morgan; MongoDB Atlas via Mongoose; dev identity auth
  (AUTH_MODE); full-stack check via a temporary status page.
- Phase 2: design tokens (src/styles/tokens.css); react-router-dom and
  TanStack Query; AppShell, Sidebar, MobileNav; Dashboard with Greeting,
  CategoryCard grid, RecentNotes, UpcomingEvents, QuickReminders (empty states).

## Session 3 — 2026-12-08
Objective: Phase 3 — Notes backend.

Completed:
- Models: Note, NoteRevision, NoteReply (all user-scoped via userScopePlugin).
- Service layer (server/services/notesService.js) and validation
  (server/services/noteValidation.js).
- REST API at /api/notes: list/filter/paginate, search, summary, get, create,
  update, delete, replies (list/add/delete), revisions.
- Original text preserved on create; every title/body edit saves a revision.
- Tag normalisation, http/https-only links, YYYY-MM-DD event dates.
- Duplicate-submit protection via clientId (unique index per user).
- Error handler: JSON parse, validation, cast and duplicate-key errors with
  per-field messages.
- Tests: `npm run test:server` (26 tests: unit, HTTP, and live-database
  service tests including multi-user isolation).

## Session 4 — 2026-12-09
Objective: Project health check + cleanup.

Verified:
- `npm run test:server`: 26/26 pass, including live MongoDB Atlas tests.
- Server boots, connects to Atlas; /api/health reports database "connected".
- `tsc --noEmit` clean; `vite build` succeeds.

Cleanup:
- Removed stray file `tore -- .gitignore` (saved git diff output).
- Removed server/notes.js (unused duplicate of server/routes/notes.js).
- Removed unused src/Message.tsx, src/App.css, src/pages/StatusPage.tsx.
- Rewrote this file and NOMO_CHANGELOG.md (sections had been duplicated);
  updated NOMO_DECISIONS.md statuses and README.md.

## Session 5 — 2026-12-10
Objective: Phase 3 Notes frontend + reminders (plan v2, decisions D-009).

Completed:
- Server: Reminder entries (date required, tick done), GET /api/notes/reminders,
  7 new tests (33/33 pass).
- Frontend: Notes list (search, type chips, tag filter, load more), editor
  (6 entry types, embed toolbar, mmddyy date, tags, links, location, X/Esc with
  discard check, Ctrl+Enter save, per-field errors), note page (Back, edit,
  delete confirm, reminder checkbox, dated updates, edit history).
- Dashboard: Notes count, Recent Notes and Quick Reminders on real data.
- Shared UI pieces in src/components/ui for later phases.
- Vitest 0.34 + 11 date tests (`npm run test:web`).

Verified: test:server 33/33, test:web 11/11 (PowerShell), tsc clean, build ok,
all new pages compile on the Vite dev server, /api proxy works.
Not yet verified: the manual browser checklist (product owner).

## Phase tracker

| Phase | Status |
|---|---|
| 1 — Foundation | COMPLETE |
| 2 — Design System & Dashboard | COMPLETE (layout; widgets show empty states until their data exists) |
| 3 — Notes | IN PROGRESS — built; manual check pending; image uploads = Phase 3C |
| 4 — Foods & Favorites | NOT STARTED |
| 5 — Gift Ideas | NOT STARTED |
| 6 — Calendar & Reminders | NOT STARTED |
| 7 — Cycle Tracker | NOT STARTED |
| 8 — Album & People | NOT STARTED |
| 9 — Personalization | NOT STARTED |
| 10 — Global Integration | NOT STARTED |
| 11 — Offline PWA | NOT STARTED |
| 12 — AI & Integrations | NOT STARTED |
| 13 — Auth & Production Security | NOT STARTED |
| 14 — Final QA & Deployment | NOT STARTED |

## Working
- Full stack boots (Vite :5173 → proxy → Express :4000 → MongoDB Atlas).
- Responsive layout shell (desktop sidebar, mobile bottom nav), routing.
- Notes API, fully tested against the real database.
- Notes UI: create, read, edit, delete, search, filter, reminders, updates, history.
- Dashboard Notes count, Recent Notes, Quick Reminders.

## Incomplete / next steps
- Phase 3C: image attachments (needs Cloudinary or S3 account) — button disabled.
- Editing replies (needs revisions) — add/delete only.
- Food/Gift/Favorites entries are notes until Phases 4–5 (D-009 C1).
- Calendar view, times, recurrence, notifications — Phase 6 (reads reminder notes).
- Entry-type settings screen — Phase 9 (list is in src/config/nomo.ts today).
- Vitest fails to find tests when run from Git Bash (lowercase c: drive);
  run `npm run test:web` from PowerShell.

## Notes
- src/hooks/useHealth.ts and src/data/health.ts are currently unused (the
  status page was removed); keep for a future status/offline indicator.
- `DB_NAME` in .env is not read by any code; the database name comes from
  MONGODB_URI.
