# Status

Last updated: end of PH1.

## Implemented

- PH0: Vite + TypeScript strict + Preact shell, hash router, installable manifest and icons, service worker with prompt-based update, offline start (tested), CSP meta, skip link, light/dark theme, reduced-motion.
- Tooling: ESLint, Prettier, Vitest (7 unit tests), Playwright (4 e2e tests incl. offline and axe), Lighthouse CI config, `budget` and licence-guard scripts, CI and Pages deploy workflows.
- Licences: `LICENSE` (MIT), `LICENSE-CONTENT` (CC BY-SA 4.0), `ATTRIBUTION.md`.

- PH1 data layer (no UI yet): IndexedDB schema v1 (13 stores), typed repositories, atomic review write, profile/settings/meta, migration engine with fixture tests, backup export/import (canonical-JSON SHA-256 checksum, format/version/checksum validation, in-memory migration, diff summary, explicit confirmation, 7-day pre-import snapshot, single-transaction write), backup reminder rule. The database opens at app start and purges expired snapshots.
- Tests: 31 unit (fake-indexeddb, includes property test export→import checksum equality and failure injection proving no partial writes) and 5 e2e.

## Partial

- Deployment: workflows are written but have not run on GitHub yet; Pages must be enabled (see `DEPLOYMENT.md`).

## Not yet implemented

Everything user-facing beyond the shell: backup/restore screen and settings (data layer exists, no UI; PH4), onboarding, tabs, dashboard, journey map, scenes, kana trainer, SRS, review centre, listening lab, grammar and kanji screens, JLPT progress, achievements, journal, professional lane, content packs, audio. Phases PH1 to PH10.

## Content coverage

No content authored. 0 destinations, 0 grammar points (of 30 N5 / 30 N4 / 34 N3 / 40 N2 in the spec), 0 kanji batches. `coverage.json` arrives with PH2.
