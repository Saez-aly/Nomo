# NOMO — DECISIONS LOG

Append-only. Do not delete past entries.

## D-001 — Frontend stack
Date: 2026-12-05. React + Vite + TypeScript.
Status: In place (Vite 4.1 / React 18.2 / TS 4.9).

## D-002 — Backend stack
Date: 2026-12-05. Node + Express + Mongoose + MongoDB Atlas.
Status: Not yet implemented.

## D-003 — Dev auth mode
Date: 2026-12-05. AUTH_MODE=development locally; real auth in Phase 13.
Status: Env var reserved.

## D-004 — Source of truth
Date: 2026-12-05. NOMO_MASTER_SPEC.md is authoritative.
Status: Active.

## D-005 — Version strategy (PENDING)
Question: Stay on Vite 4 / TS 4.9, or upgrade to Vite 6 / TS 5.x?
Recommendation: Stay pinned now; upgrade later as an isolated task.
Status: Awaiting approval.

## D-006 — Styling (PENDING)
Question: CSS Modules + tokens, or Tailwind?
Recommendation: CSS Modules + tokens.
Status: Awaiting approval.

## D-007 — Router (PENDING)
Question: Install react-router-dom v6 next session?
Recommendation: Yes.
Status: Awaiting approval.

# NOMO — DECISIONS LOG

Append-only. Do not delete past entries.

## D-001 — Frontend stack
Date: 2026-12-05. React + Vite + TypeScript.
Status: In place (Vite 4.1 / React 18.2 / TS 4.9).

## D-002 — Backend stack
Date: 2026-12-05. Node + Express + Mongoose + MongoDB Atlas.
Status: IMPLEMENTED (Session 2).

## D-003 — Dev auth mode
Date: 2026-12-05. AUTH_MODE=development locally; real auth in Phase 13.
Status: IMPLEMENTED. devAuthMiddleware attaches DEV_USER. Server refuses
to start in production with dev auth enabled.

## D-004 — Source of truth
Date: 2026-12-05. NOMO_MASTER_SPEC.md is authoritative.
Status: Active.

## D-005 — Version strategy
Date: 2026-12-06. APPROVED: stay on Vite 4 / TS 4.9 for now.
Upgrade later as an isolated task.
Status: Confirmed.

## D-006 — Styling
Date: 2026-12-06. APPROVED: CSS Modules + design tokens.
Phase 2 will introduce src/styles/tokens.css.
Status: Confirmed.

## D-007 — Router
Date: 2026-12-06. APPROVED: react-router-dom v6.
Status: IMPLEMENTED. BrowserRouter + Routes in main.tsx / App.tsx.

## D-008 — Server language
Date: 2026-12-06. Plain JavaScript (ES modules) for the server.
Frontend remains TypeScript. JSDoc types used in server files where helpful.
Status: IMPLEMENTED.

## D-009 — Frontend data layer
Date: 2026-12-06. TanStack Query v5 (react-query).
Centralised QueryClient in main.tsx. All server calls go through
src/lib/apiClient.ts → src/data/*.ts → hooks → components.
Status: IMPLEMENTED.

## D-010 — App.tsx export bug
Date: 2026-12-06. Approved fix: export default App (not Message).
Status: FIXED in Session 2.