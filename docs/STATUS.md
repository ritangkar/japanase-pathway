# Status

Last updated: Chapter 2 slice (D201 to D203).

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

- Progress extras: JLPT screen (third-party hour ranges, your logged in-app hours, hours left, straight-line projection from your own last 14 days with a minimum-data rule, goal-month status worded as reachable / stretch / unlikely, content coverage per level) and a grammar library for installed chapters. Both are tested (`jlpt.test.ts`; Playwright axe on both screens; the grammar library is exercised in the scene e2e). Official 2027 test dates are deliberately not shown because they are not confirmed.
- Docs: `DEVICE-CHECKLIST.md` (what must be checked on real phones), `MAINTENANCE.md`, open decisions 6 to 9 in `DECISIONS-NEEDED.md`.
- Lighthouse (desktop preset, onboarding page): performance, accessibility and best-practices thresholds pass.

- Chapter 2 slice (D201 hotel, D202 convenience store, D203 Shinjuku Station): 34 more words, 10 more grammar points (G5-09, 10, 14, 16, 19, 24, 27, 28, 29, 30), 20 sentences, 3 scenes with branching dialogues, 48 exercises, 3 SVG scenes. Pack `ch02-tokyo`. Totals now: 107 words, 23 of 30 N5 grammar points, 9 of 66 destinations, 142 exercises, all unreviewed. A new unit test runs every authored practice exercise through the app's question builder. Scene choices are now shuffled at display time. The authoring script is `scripts/author/build-chapter.mjs` (`npm run author:ch01` or `author:ch02`) and merges into the shared lexicon.
- Not yet authored in Chapter 2: D204 to D218 and its gate. D201 stays locked until the Chapter 1 gate is passed, which needs all of D101 to D106 mastered over several days.

- Chapter 2, D204 to D210 (Shibuya, ramen shop, Harajuku, Akihabara arcade and electronics, Asakusa, Tsukiji): 55 more words and the last seven N5 grammar points (G5-17, 18, 20, 21, 22, 23, 25), so all 30 N5 grammar points now exist. 7 scenes, 65 exercises. Totals: 162 words, 16 destinations, 213 exercises, all unreviewed.
- Chapter 2, D211 to D218 (Ginza, Ueno, Skytree, Tokyo Tower, Odaiba, Yamanote loop, izakaya, cafe plans): 47 more words, 8 scenes, 60 exercises, no new grammar. Chapter 2 is now fully authored: 24 of 66 destinations, 209 words, 30 of 30 N5 grammar points, 273 exercises. The CH02 gate screen now runs a second section (15 reading and listening items, pass mark 70%) in addition to the mixed section (80%). It uses original practice items and is labelled as not an official JLPT score.

- Kanji (97 items): taught with the first word that uses them (Chapters 1 and 2). Each has meanings, on/kun readings, stroke count, stroke-order image from KanjiVG (real data, fetched at authoring time; CC BY-SA 3.0, attributed in `ATTRIBUTION.md`), example words, and a meaning exercise. Screens: kanji list, detail with stroke order and example-word audio, practice round; kanji also join the review queue. **Meanings and readings were written by me from common usage because KANJIDIC2 could not be downloaded here, and are unreviewed; check them against a dictionary before relying on them.** 97 kanji is roughly the N5 target range (80 to 110), though some taught here (for example 洗, 案, 港) are probably beyond the official N5 set. The other 130 kanji that appear inside vocabulary words are not yet kanji items.
- Chapter 3, D301 to D310 (Shinkansen, Kyoto buses, Fushimi Inari, Kiyomizu-dera, Arashiyama, Gion tea house, Nishiki Market, kaiseki, ryokan, Nara): 67 N4 words, 10 scenes with a two-choice dialogue each, 22 N4 grammar points (G4-01, G4-02, G4-05 to G4-21, G4-28, G4-29, G4-30), 41 more kanji with KanjiVG stroke data, 154 exercises. G4-01, G4-02 and G4-28 are taught in D303, D305 and D306 instead of the curriculum's D212, D213 and D308; the moves are recorded in `content/reference/amendments.json` and nothing else is exempt from the linter. Not authored: a Mizuki phone-call scene and the CH03 gate content beyond reusing the chapter's own reading and listening items; G4-03 and G4-04 (plain form, quotation), planned for D218 in the curriculum, are not written. Unchecked on a real device; the chapter-3 pack passes lint and builds but has no end-to-end browser test like D101. Dialogues are short and tagged unreviewed; the Japanese needs a native reader.
- Chapter 4, D401 to D407 (Dotonbori, Osaka Castle, Shinsekai, Kuromon Market, USJ, Den Den Town, Kansai-ben with Fumi): 44 words, 7 scenes, 8 N4 grammar points (G4-22 to G4-27, and G4-03/G4-04 which the blueprint places in D407; recorded in `content/reference/amendments.json`), 30 more kanji. All 30 N4 grammar points now exist. The Kansai-ben scene is recognition only: you answer in standard Japanese and the dialect lines are tagged casual. Not authored: the chapter-4 gate's N3 preview items (there is no N3 content). No browser test plays a Chapter 4 scene; lint and build pass.
- Stroke-order is a static numbered image, not an animation.

## Partial

- No bundled audio: all Japanese speech in Chapter 1 comes from the device voice (ADR-004; OQ-01 on a licensed voice source is still open). Readings were checked with kuromoji; five words needed documented `readingOverride` entries.
- The gate screen is covered by logic unit tests only: passing it needs all six destinations mastered, which needs study across separate days, so there is no end-to-end test of a passed gate yet.
- Listening lab (`#/lab`): 12 original minimal pairs (long vowels, double consonants, voicing, ん) played with device TTS; unscored and not saved. Voice quality varies by device.
- Practice mock (`#/mock`): samples vocabulary, grammar and listening items from downloaded chapters; per-section results only, no scaled score, labelled unofficial, not saved to reviews.
- Achievements and journey stamps (`#/more/journal`) are awarded from real evidence (mastery, sessions, streaks); journal notes are stored locally.
- Matching and sentence-building exercise types exist in the schema but have no runner, so no content uses them.

- The scene player and exercise runner are covered by unit tests of their mapping logic only. No chapter content exists yet, so they have never run against a real scene in a browser; PH5 is where they get end-to-end coverage.
- Shadowing and speaking exercise types are not scored (the app does not grade pronunciation); the scene player skips them.
- Review sessions rate answers Good/Again only; peeks and scaffolds are not yet surfaced in the question UI.

- Deployment: workflows are written but have not run on GitHub yet; Pages must be enabled (see `DEPLOYMENT.md`).

## Not yet implemented

Be clear about the size of the gap: the app is a working, tested framework with one real chapter. Not built or not authored:

- **Content**: Chapters 5 and 6 (25 of 66 destinations), all N3/N2 grammar, the N5/N4/N3/N2 mock tests, the professional lane (P01 to P14), the announcement simulator, email composer. Without them the app cannot take a learner to any JLPT level; the JLPT screen says so.
- **Features**: memories (photo/audio) in the journal, official-format mock exams for N5 to N2 (the practice mock is a small original sample), speaking exercises with recording in scenes (the recorder and mora trainer exist), sound effects, File System Access auto-save, Noto Sans JP font subsetting (system Japanese font stack is used), the sound-check demo beyond a single phrase.
- **Verification**: nothing has run on a real iPhone or Android device (see `DEVICE-CHECKLIST.md`); GitHub Pages deployment has not run; importers have only seen fixtures.

## Content coverage

Authored: 41 of 66 destinations (Chapters 1 to 4), all 30 N5 and all 30 N4 grammar points, 0 N3/N2 grammar, 320 vocabulary items (209 N5, 111 N4), 168 kanji items. The N5 vocabulary target is 700 to 1000 words, so the app currently covers roughly 25% of it. `dist/coverage.json` is generated by every build. The JMdict and KANJIDIC2 importers were tested on fixtures only; the KanjiVG files were fetched directly and copied unmodified.
