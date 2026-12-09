# Nomo

> Get to Nomo.

Personal CRM / personal memory management system.
See NOMO_MASTER_SPEC.md for the full specification.

## Status
Phases 1–2 complete. Phase 3 (Notes): backend done, frontend next.
See NOMO_PROGRESS.md.

## Stack
- Frontend: React 18 + Vite 4 + TypeScript, React Router, TanStack Query,
  CSS Modules + design tokens (src/).
- Backend: Node + Express + Mongoose (server/), MongoDB Atlas.
- index.html is only Vite's entry page: it holds `<div id="root">` and loads
  src/main.tsx, which renders the React app into it.

## Setup
    cd "$HOME\vite-project"
    npm install
    Copy-Item .env.example .env
    # then set MONGODB_URI in .env to your Atlas connection string

## Development
Run both, in two terminals:

    npm run server:watch   # Express API on http://localhost:4000
    npm run dev            # React app on http://localhost:5173 (proxies /api to :4000)

Check the backend: open http://localhost:4000/api/health — "database" should be "connected".

## Tests
    npm run test:server

Unit and HTTP tests run without a database. Service tests use MONGODB_URI
from .env (throw-away users nomo-test-A/B, cleaned up after) and are skipped
if it is not set.

## Documentation
- NOMO_MASTER_SPEC.md — authoritative specification
- NOMO_PROGRESS.md — session log + phase tracker
- NOMO_CHANGELOG.md — chronological changes
- NOMO_DECISIONS.md — decisions log
- README.md — this file
- .env.example — env var names only

## Customization markers
NOMO-CONFIG, NOMO-CHANGEPOINT, NOMO-TODO, NOMO-DECISION,
NOMO-SECURITY, NOMO-OFFLINE, NOMO-UI, NOMO-INTEGRATION.

Find them (PowerShell):
    Get-ChildItem -Recurse -Include *.ts,*.tsx,*.css,*.html |
      Select-String -Pattern "\[NOMO-(CONFIG|CHANGEPOINT|TODO)\]"

## Dev auth
Local dev access is intentionally open. Real auth is Phase 13.

## Dev notes
- .env should define NODE_ENV=development and AUTH_MODE=development.
- The backend refuses to start with NODE_ENV=production and AUTH_MODE=development
  (server/config/index.js).