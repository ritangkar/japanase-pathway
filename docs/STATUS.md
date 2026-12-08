# Status

Last updated: end of PH5.

## Implemented

- PH0: Vite + TypeScript strict + Preact shell, hash router, installable manifest and icons, service worker with prompt-based update, offline start (tested), CSP meta, skip link, light/dark theme, reduced-motion.
- Tooling: ESLint, Prettier, Vitest (7 unit tests), Playwright (4 e2e tests incl. offline and axe), Lighthouse CI config, `budget` and licence-guard scripts, CI and Pages deploy workflows.
- Licences: `LICENSE` (MIT), `LICENSE-CONTENT` (CC BY-SA 4.0), `ATTRIBUTION.md`.

- PH1 data layer (no UI yet): IndexedDB schema v1 (13 stores), typed repositories, atomic review write, profile/settings/meta, migration engine with fixture tests, backup export/import (canonical-JSON SHA-256 checksum, format/version/checksum validation, in-memory migration, diff summary, explicit confirmation, 7-day pre-import snapshot, single-transaction write), backup reminder rule. The database opens at app start and purges expired snapshots.
- Tests: 31 unit (fake-indexeddb, includes property test export→import checksum equality and failure injection proving no partial writes) and 5 e2e.

- PH2 content system: JSON Schemas, content linter (schema, references, traceability, readings via kuromoji, register, exercise unambiguity and distractor rules, dialogue branching and retry paths, kanji gate, audio hash, remap/registry, review-status honesty), scripts (`content:check`, `content:audio`, `content:registry`, `content:coverage`, importers, pack builder), pack loader with hash verification and all-or-nothing explicit download into the Cache API, ID remap on learner data, `coverage.json` and `packs/index.json` emitted by `npm run build`. 56 unit tests, including broken-content fixtures.

- PH3 learning engine (no UI yet): FSRS scheduler per item and skill (`ts-fsrs` behind a pure adapter), mastery (item learned, M-DEFAULT destination rule), unlock chain and chapter-gate thresholds, adaptive scaffolding, weakness and remedial selection, daily session planner (time-budget aware, new-item budget 12/1/3, backlog protection, interleaving), streaks with rest days and freezes, XP constants, and IndexedDB glue (`submitReview`, `refreshProgress`, scene and gate results). 45 more unit tests including the properties "review never yields a past due date" and "unlock never occurs when mastery rules fail".

- PH4 app shell and S0: first-run onboarding (daily time, goal dates, sound check, storage persistence, install help), tab bar, Today (daily plan from the planner, due count, streak, backup reminder), Journey map of all 66 destinations with lock reasons and per-chapter explicit download, scene player (explore, observe, listen, branching dialogue with critical-error tracking, scored practice, retain, culture) driven by pack content, review centre and review session (kana and vocabulary questions from due items), Progress (real counts only; JLPT hour ranges labelled as third-party estimates), kana trainer (hiragana and katakana by row, mora-beat trainer, romaji IME input), settings, backup and restore UI, About. Audio: bundled clip, then device Japanese TTS, then text with a notice; 0.7× speed; recorder for self-listening. Checked: 139 unit tests, 17 Playwright tests (first run, kana quiz at 390 px with persistence across reload, offline, axe on 10 screens), JS 49 KB gzip.

- PH5 Chapter 1 content (D101 to D106): 73 vocabulary items, 13 grammar points (G5-01 to 08, 11, 12, 13, 15, 26, 02, 03, 05, 06), 27 example sentences, 6 scenes each with a branching dialogue (wrong replies show a consequence and return to the same turn; five critical-mistake branches), 94 exercises (sign reading, audio recognition via device TTS, cloze, response selection), and 6 original SVG scene images. All of it is marked `unreviewed`. Sources of truth are the JSON files under `content/`; `npm run author:ch01` regenerates them from `scripts/author/ch01-*.mjs`. Chapter gate (CH01-GATE) screen mixes up to 25 exercises from the chapter and records the result. Linter now also requires every scene to offer a listening and a reading exercise (needed for the mastery rule). Fixed a real bug found by the first end-to-end download: asset hashes in the pack index were computed on a latin1 string, so any non-ASCII asset failed integrity checking. Verified in Chromium: download Chapter 1, play D101 end to end at 390 px (including a wrong reply and its retry), axe on its stages, and offline replay.

## Partial

- No bundled audio: all Japanese speech in Chapter 1 comes from the device voice (ADR-004; OQ-01 on a licensed voice source is still open). Readings were checked with kuromoji; five words needed documented `readingOverride` entries.
- The gate screen is covered by logic unit tests only: passing it needs all six destinations mastered, which needs study across separate days, so there is no end-to-end test of a passed gate yet.
- Listening lab (minimal pairs) is not built; listening is practised through audio-recognition exercises and the mora trainer only.
- Chapter 1 contains no kanji items: signs are taught as whole words, which the kanji gate allows. Kanji screens arrive with PH6.
- Matching and sentence-building exercise types exist in the schema but have no runner, so no content uses them.

- The scene player and exercise runner are covered by unit tests of their mapping logic only. No chapter content exists yet, so they have never run against a real scene in a browser; PH5 is where they get end-to-end coverage.
- Shadowing and speaking exercise types are not scored (the app does not grade pronunciation); the scene player skips them.
- Review sessions rate answers Good/Again only; peeks and scaffolds are not yet surfaced in the question UI.

- Deployment: workflows are written but have not run on GitHub yet; Pages must be enabled (see `DEPLOYMENT.md`).

## Not yet implemented

Listening lab, grammar library and kanji screens, JLPT progress screen with projected dates, achievements, journal, professional lane, mock exams, announcement simulator (PH5 to PH9). Also not implemented: Noto Sans JP font subsetting (system Japanese font stack is used), the sound-check demo of REQ-ONB-002 beyond a single TTS test phrase, File System Access auto-save, sound effects.

## Content coverage

Authored: 6 of 66 destinations (Chapter 1), 13 of 30 N5 grammar points, 0 N4/N3/N2 grammar, 73 vocabulary items, 0 kanji items. The N5 vocabulary target is 700 to 1000 words, so the app currently covers roughly 10% of it. `dist/coverage.json` is generated by every build and currently shows 0 authored destinations. Importers were tested on fixtures only, not on the real JMdict/KANJIDIC2/KanjiVG downloads.
