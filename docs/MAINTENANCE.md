# Maintenance

## Daily commands

| Task                       | Command                                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Run everything CI runs     | `npm run lint && npm test && npm run content:check && npm run build && npm run budget && npm run test:e2e` |
| Dev server                 | `npm run dev` (serves under `/japanase-pathway/`)                                                          |
| Content lint only          | `npm run content:check`                                                                                    |
| Rebuild packs and coverage | `npm run build`                                                                                            |

On a machine without Playwright's default browser set `PW_CHROMIUM_PATH`; Lighthouse needs `CHROME_PATH`.

## Adding or changing content

1. Content lives as JSON under `content/` (lexicon, packs, images, manifests). Chapter 1 is generated from `scripts/author/ch01-*.mjs` with `npm run author:ch01`; for a new chapter either copy that pattern or write the JSON by hand. The JSON files, not the generator, are the source the app reads.
2. Every new file needs an entry in `content/licences/manifest.json` (a trailing `/**` covers a folder). Third-party material needs its licence id from `content/licences/index.json` and a note in `ATTRIBUTION.md`.
3. Run `npm run content:check`. It enforces: schema validity, resolvable references, traceability to a destination/scene/exercise, kuromoji reading checks (add a documented `readingOverride` to a vocabulary item when the analyser is wrong), register consistency inside a turn, only-taught-kanji in scene text, distractor rules, dialogue retry paths, a listening and a reading exercise per scene, audio text hashes, and that a published id never silently disappears.
4. New content stays `reviewStatus: "unreviewed"` until a named reviewer has read it. Never write `reviewed` without `reviewedBy`.
5. Run `npm run build`. It emits `dist/packs/index.json` and `dist/coverage.json`; read the coverage output before claiming a level is covered.

## Renaming or removing an id

Learner progress is keyed by item id. If a published id changes or disappears, add it to `content/remap.json` (old → new). The linter fails otherwise, and the app applies the remap to local data on load.

## Changing the database

Bump `SCHEMA_VERSION`, add a migration in `src/data/migrations.ts` (structural `up` and pure `migrateData`), and add a fixture snapshot of the previous version under `tests/fixtures/`. Backups from older versions are migrated in memory on import.

## Releases

Pushing to `main` runs the deploy workflow. The service worker uses prompt-based updates: a returning visitor sees "A new version is available" and chooses when to reload. Bump `version` in `package.json` for a user-visible release (shown in About and in backups).

## Dependency upkeep

Dependencies are pinned in `package-lock.json`. `npm run content:check` includes a guard against copyleft or unknown licences entering the bundle. Review `npm audit` and the FSRS library (`ts-fsrs`, MIT) when upgrading; the scheduling adapter in `src/domain/srs.ts` is the only code that touches it.
