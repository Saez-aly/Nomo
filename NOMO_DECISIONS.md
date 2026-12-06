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