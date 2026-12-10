# NOMO — DECISIONS LOG

Append-only. Do not delete past entries.

## D-001 — Frontend stack
Date: 2026-12-05. React + Vite + TypeScript.
Status: In place (Vite 4.1 / React 18.2 / TS 4.9).

## D-002 — Backend stack
Date: 2026-12-05. Node + Express + Mongoose + MongoDB Atlas.
Status: In place (2026-12-07). Notes API added 2026-12-08.

## D-003 — Dev auth mode
Date: 2026-12-05. AUTH_MODE=development locally; real auth in Phase 13.
Status: In place (server/middleware/devAuth.js; production start blocked in server/config/index.js).

## D-004 — Source of truth
Date: 2026-12-05. NOMO_MASTER_SPEC.md is authoritative.
Status: Active.

## D-005 — Version strategy
Question: Stay on Vite 4 / TS 4.9, or upgrade to Vite 6 / TS 5.x?
Recommendation: Stay pinned now; upgrade later as an isolated task.
Status: Approved 2026-12-07 — stay pinned on Vite 4 / TS 4.9.

## D-006 — Styling
Question: CSS Modules + tokens, or Tailwind?
Recommendation: CSS Modules + tokens.
Status: Approved 2026-12-07 — CSS Modules + src/styles/tokens.css.

## D-007 — Router
Question: Install react-router-dom v6 next session?
Recommendation: Yes.
Status: Approved 2026-12-07 — react-router-dom v6 installed.

## D-008 — Server data access
Date: 2026-12-08. TanStack Query on the frontend for server state; on the
backend, thin routes call a service layer, and every query is scoped to
req.user.id (never a userId from the request).
Status: In place for Notes.

## D-009 — Notes entry types, reminders, images, dates
Date: 2026-12-09. Product owner decisions for Phase 3 (Notes frontend).
- C1: Six entry types (Note, Reminder, Nutshell, Food, Gift, Favorites) in
  src/config/nomo.ts NOTE_TYPES. Labels are renamable; keys are permanent.
  Food/Gift/Favorites are notes for now; in Phases 4–5 they create real
  Food/Gift/Favorite records linked to the source note (spec 10.3, 15).
- C2: A Reminder's date lives only on the note (eventDate + completedAt).
  Quick Reminders reads GET /api/notes/reminders. The Phase 6 calendar is a
  view over dated records (events, reminder notes, gift deadlines, cycle
  forecasts if enabled) and must not copy the date. Cycle tracker stays optional.
- C3: Image button shown disabled until Phase 3C adds uploads (Cloudinary or S3).
- C4: Date entry: mmddyy primary, mm/dd/yyyy accepted, plus the native date picker.
- Replies are text-only for now.
Status: In place.
