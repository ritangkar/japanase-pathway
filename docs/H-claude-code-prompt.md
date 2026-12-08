# Deliverable H: Claude Code Implementation Prompt

Paste everything below the line into Claude Code, started in the root of a new empty repository that contains this `japan-journey-spec` folder's contents (`docs/` and `handoff/`).

---

You are implementing **Nihon Journey**, an installable, offline-first PWA that teaches Japanese (JLPT N5 to N2 plus a professional track) through an immersive virtual journey across Japan. It is for a single learner (personal use), hosted on **GitHub Pages from a public repository**, with **no backend, no database server, no API keys, and no recurring cost**. The complete specification is already in this repository. Your job is to build the real application, not a prototype.

## 0. Ground rules (read first, obey throughout)
1. **Read before coding.** Read `handoff/handoff.json` in full, then `docs/A` to `docs/F`. If `handoff/handoff.json` does not exist, run `python3 handoff/tools/merge.py`. The JSON is the source of truth for IDs, requirements, destinations, grammar points, schemas, and the roadmap; the markdown explains the reasoning. If they conflict, stop and report the conflict instead of guessing.
2. **Understand the whole product before writing code.** Before the first line of application code, write `docs/implementation-plan.md`: a one-page summary of the product in your own words, the architecture you will build, the phase list from `implementation_roadmap`, and any problems you found in the spec. Then **validate the architecture** (section 2) and record the outcome as ADRs in `docs/adr/`.
3. **Incremental, shippable phases.** Follow the phases PH0 to PH10 in `implementation_roadmap`. Finish and verify a phase before starting the next. Commit at the end of each phase with a clear message. Never leave the main branch broken.
4. **No fakes.** Do not create a static prototype and declare the task done. Do not add placeholder buttons for features that do not work. Do not pad the app with repetitive or meaningless sample lessons. Every visible control must do what its label says. If a feature cannot be finished in this phase, do not show it; list it in `docs/STATUS.md` under "Not yet implemented".
5. **Content honesty.** The full curriculum is far larger than one phase can author. Build the content pipeline, author real content for the chapters you have reached, and publish an honest `coverage.json` and `docs/STATUS.md` listing every grammar point, kanji batch, and destination without content. Never mark content "reviewed" unless a reviewer is recorded.
6. **Licences.** The repository is public. Only include original content and open-licensed content listed in `licensing` and `content_sources`. **Never** add Marugoto, Japan Foundation, NHK, or JLPT test material. Every file under `content/` needs a licence-manifest entry; CI must fail without one. Do not import SKIP, Four Corner, or Pinyin fields.
7. **No runtime network dependencies.** No third-party scripts, analytics, CDNs, or API calls at runtime. Everything is served from the same origin.
8. **Do not invent browser capabilities.** Feature-detect everything (speech recognition, speech synthesis voices, MediaRecorder formats, storage persistence, File System Access). Where behaviour on iOS or Android cannot be verified in your environment, say so in `docs/DEVICE-CHECKLIST.md` for the learner to test.
9. **Pronunciation honesty.** Speech recognition is a transcription check only. The UI must say so. Never display a "pronunciation score".
10. **Dates honesty.** The JLPT Progress screen must show hours needed as ranges, hours logged, a projected date from measured pace, and an honest status. Never compress the curriculum to fit the learner's target dates.
11. **No personal data in the repo.** Add `*backup*.json` to `.gitignore`. Never commit learner data.
12. If something requires a decision that changes scope or architecture, write it in `docs/DECISIONS-NEEDED.md` and continue with the recommended default.

## 1. What to build (summary)
- 18 screens (see `ux_specification.screens`), bottom-tab navigation (Today, Journey, Review, Progress, More), hash routing.
- Learning engine: scene player with the eight stages (Explore, Observe, Listen, Understand, Interact, Practise, Retain, Progress), branching dialogue with consequences, all exercise types in `data_schemas.exercise`, mastery-gated unlocking, adaptive difficulty, weakness tracking, daily session planner.
- SRS: FSRS-style scheduler per item and per skill (recognise, recall, listen, produce), session new-item budgets, interleaving of old items into new scenes.
- Kana trainer (hiragana and katakana, dakuten, small kana, long vowels, geminates, romaji phase-out), kanji learning (reading-first, stroke order from KanjiVG data), vocabulary cards (image first, tap to reveal, peek logging), grammar notes after exposure, listening lab (minimal pairs, announcement simulator), shadowing with recording, optional speech-recognition transcription check.
- Professional track (modules P01 to P14) as a parallel lane with unlock rules.
- Journey map with six chapters and destinations from `destinations`; travel stamps, memories, achievements, journal; none gate content.
- JLPT Progress screen with coverage computed from `coverage.json`.
- Data: IndexedDB for all learner data; static content in versioned JSON packs loaded without code changes; migrations; **JSON backup export/import with checksum, diff summary, confirmation, and pre-import snapshot**.
- PWA: installable, offline-first, prompt-based updates, explicit chapter download, storage persistence request, iOS install guidance.

## 2. Validate the architecture first (PH0 prerequisite)
Before building, write short spikes (kept under `spikes/`, deleted or archived afterward) and record results in ADRs:
1. Vite + TypeScript + Preact + `vite-plugin-pwa` building to a GitHub Pages **project site** base path; confirm the service worker scope, manifest `start_url`, and hash routing work under the base path.
2. `idb` versus Dexie: pick one by bundle size and transaction ergonomics. Default to `idb`.
3. FSRS: evaluate `ts-fsrs` (check licence and bundle size) against an in-house implementation of a documented FSRS-style algorithm. Whatever you choose, the scheduler must be pure and deterministic with an injected clock.
4. Audio: confirm how you will play two speeds, how voice loading works with `/ja[-_]JP/`, and how you will detect missing voices.
5. Offline: prove that after installing and downloading a pack, the app starts and runs in airplane mode (Playwright with `context.setOffline(true)` plus manual instructions for a real device).
If any spike contradicts the spec, document it in `docs/DECISIONS-NEEDED.md` and use the safest alternative.

## 3. Phases (follow `implementation_roadmap`; exit criteria are mandatory)

**PH0: Repo, tooling, PWA shell, CI, deploy.** Initialise package, TypeScript strict, ESLint, Prettier, Vitest, Playwright, Lighthouse CI. Add `.github/workflows/ci.yml` (PR checks) and `deploy.yml` (Pages via `actions/upload-pages-artifact` and `actions/deploy-pages`; re-check current action versions). Add `LICENSE` (MIT for code), `LICENSE-CONTENT` (CC BY-SA 4.0), `ATTRIBUTION.md`, `.gitignore`. Implement the installable shell with manifest, icons, service worker, and the update prompt. Exit: shell served from Pages, installable, offline reload works, CI green, size-budget and licence-guard scripts run in CI.

**PH1: Data layer.** Implement the IndexedDB schema (`indexeddb`), typed repositories, migrations with fixture tests, `meta`, settings, profile, and **backup/restore** exactly as in `backup_strategy`, including canonical-JSON checksum, in-memory migration of imports, diff summary, single-transaction write, and the 7-day pre-import snapshot. Exit: property test "export then import yields equal checksum" passes; failure injection proves no partial writes.

**PH2: Content system.** Implement JSON Schemas under `content/schema/`, pack manifest, loader with hash verification, explicit chapter download into the Cache API, ID-remap handling, and scripts: `import-jmdict`, `import-kanjidic`, `build-kanji-strokes`, `lint-content`, `build-audio` (manifest and text hashes), `build-packs`, `coverage`, `check-licences`, `budget`. The linter enforces: schema validity, reference resolution, traceability (level, chapter, destination, scenario, exercises, review), reading-versus-text checks using a build-time morphological analyser (choose one with a compatible licence; document it), register consistency, exercise answer unambiguity, distractor rules, audio text-hash match, and licence manifest coverage. Exit: a sample pack passes lint; deliberately broken fixtures fail with clear messages.

**PH3: Learning engine.** Implement SRS, mastery computation, the unlock rule (`gamification.unlockRule`), adaptive difficulty (`adaptiveDifficulty`), the session planner (time budget aware: reviews, new scene, kanji, listening, free slot), weakness tracking and remedial mini-scene scheduling, XP, streaks with rest days and freezes. Exit: unit and property tests pass, including "unlock never occurs when mastery rules fail" and "review never yields a past due date".

**PH4: Core UI.** Implement the design system tokens and components, theme (light, dark, high contrast), onboarding (including voice check and storage check), dashboard, journey map, destination card, scene player skeleton with all eight stages, kana trainer with mora timing audio, settings, backup screen. Follow `design_system` and `ux_specification`; meet WCAG 2.2 AA (axe in CI). Exit: S0 kana flow usable end to end on a 390 px viewport.

**PH5: Chapter 1 complete.** Author real content for D101 to D106 (and the Chapter 1 gate) from `destinations` and `scenarios`: images (original SVG illustrations), dialogues, exercises for every type, audio via the audio pipeline (bundled clip, TTS fallback), vocabulary and grammar items with full traceability. Implement review centre and listening lab (minimal pairs from S0). Exit: Chapter 1 is playable from start to gate, with audio, reviews appearing correctly, mastery gating unlocking Chapter 2, and `coverage.json` showing Chapter 1 complete.

**PH6: Chapter 2 and kanji.** Author D201 to D218, the N5 kanji batches, N5 grammar G5-01 to G5-30 with notes and drills, announcement simulator, grammar library, kanji screens with stroke order. Exit: every N5 grammar point has a scene, exercises, and a review path; N5 original mock sections exist; the Chapter 2 gate works.

**PH7: Progress, achievements, journal, professional lane.** JLPT Progress with hours ranges and projected dates, achievements, travel stamps, memories, journal, professional modules P01 to P05 with unlock rules, email composer exercises. Exit: the not-on-track state renders honestly for the default target dates.

**PH8: Chapters 3 and 4.** D301 to D407, N4 grammar, N4 kanji batches, Kansai-ben exposure, N4 mock. Exit: N4 coverage complete in `coverage.json`.

**PH9: Chapters 5 and 6, professional P06 to P14, N3 and N2 mocks.** Author as much real content as can be validated; for the remainder, leave the pipeline ready and list gaps explicitly in `docs/STATUS.md`. Do not fill gaps with filler.

**PH10: Hardening.** Accessibility audit, performance against budgets, Lighthouse PWA checks, Playwright e2e for the critical journeys (first run, daily session, gate failure and retry, offline, backup and restore), `docs/DEVICE-CHECKLIST.md` for the learner to run on a real Android phone and iPhone, `docs/DEPLOYMENT.md`, `docs/MAINTENANCE.md` (how to add a pack, a destination, a grammar point, a kanji batch; how to cut a release; how to rotate action versions).

## 4. Quality gates (must pass in CI before any merge)
- `npm run lint`, `npm run test`, `npm run content:check` (schemas, traceability, licences, audio hashes), `npm run build`, `npm run budget` (site under 300 MB, pack under 40 MB, first-load JS under 200 KB gzipped), Playwright e2e, axe checks.
- Property tests: scheduler never schedules in the past; import-then-export checksum equality; unlock gating; ID-remap requirement.

## 5. Content authoring rules
- Every lesson has explicit objectives shown before and checked after.
- Every vocabulary item, grammar point, and kanji traces to level, chapter, destination, scenario, exercises, and review schedule.
- Japanese must be natural and correct; tag register on every sentence; keep politeness consistent inside a turn; provide readings; kanji only from the declared set for that point in the curriculum.
- Exercises have unambiguous answers or explicit accepted-answer lists; distractors follow rules (same category, similar sound, similar shape), not randomness.
- Images first, English hidden by default; peeks are logged and reduce mastery credit.
- Dialogue choices have consequences; wrong or impolite choices change the scene and lead to a retry path.
- Cultural and procedural facts are short, sourced notes. If you cannot verify a fact, omit it or mark it for review.
- AI-authored content must pass the linter and be marked `reviewStatus: "unreviewed"` until a reviewer is recorded.

## 6. Audio
Resolution order: bundled licensed clip, then device TTS (`ja-JP`, `ja_JP`), then text only with a notice. Verify that any bundled audio has a licence entry that allows redistribution in a public repo; if the audio source is undecided, ship TTS-only and record it as an open decision (OQ-01). Playback speeds 0.7x and 1.0x. Autoplay only after a user gesture. Recording uses MediaRecorder with format detection; recordings stay local and are excluded from backup by default.

## 7. Offline and storage
Precache the app shell and font subsets. Packs and audio download explicitly per chapter with a size warning. Request `navigator.storage.persist()` after install and show the result in Settings. Show a backup reminder after 7 days without a backup and after each chapter gate. Never show a blank screen when a pack is missing offline.

## 8. Deliverables at the end
- Working app deployed from `main` to GitHub Pages.
- `README.md` with install and usage instructions for the learner, including how to install on iOS and Android.
- `docs/STATUS.md` (implemented, partial, not implemented, content coverage by level), `docs/DEVICE-CHECKLIST.md`, `docs/DEPLOYMENT.md`, `docs/MAINTENANCE.md`, `docs/adr/`.
- `coverage.json` published with the build.
- A final report summarising what works, what is incomplete, test results, and decisions needing the learner.

## 9. How to work
Work phase by phase. At the start of each phase, state the phase goal and exit criteria; at the end, run the full gate suite, fix failures, update `docs/STATUS.md`, and commit. Use small commits. Prefer the simplest dependency-light solution that meets the requirement. If you are unsure whether something is verified or assumed, check the label in the spec (V, R, D, U): treat U items as open questions to resolve or surface, not facts.

Begin by reading `handoff/handoff.json`, then write `docs/implementation-plan.md` and the ADRs from section 2.
