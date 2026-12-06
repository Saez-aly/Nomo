# Nomo

> Get to Nomo.

Personal CRM / personal memory management system.
See NOMO_MASTER_SPEC.md for the full specification.

## Status
Phase 1 — Project Foundation, in progress. See NOMO_PROGRESS.md.

## Setup
    cd "$HOME\vite-project"
    npm install
    Copy-Item .env.example .env

## Development
    npm run dev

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
- Backend (not yet present) must refuse production start with dev auth.