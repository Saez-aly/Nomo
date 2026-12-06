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