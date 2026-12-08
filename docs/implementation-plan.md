# Implementation plan

Status: written at the start of PH0. Source of truth for IDs and requirements is `handoff/handoff.json`; this page records how they will be built and what is wrong or unclear in the spec. I have read `handoff.json` sections for architecture, data, backup, deployment, licensing, testing, roadmap, UX and risks, and `docs/F`. I have not yet read the destination/scenario sections or docs A–E in full; that happens before PH2/PH5, and anything found then is added below.

## 1. Product in my own words

Nihon Journey is a single-learner, installable, offline-first PWA that teaches Japanese from zero to roughly JLPT N2 (plus a professional lane) as a trip through Japan: Narita → Tokyo → Kyoto → Osaka → beyond → living in Japan. Each destination is a scene with eight stages (Explore, Observe, Listen, Understand, Interact, Practise, Retain, Progress). English is hidden by default; images, audio and consequence-driven dialogue carry meaning. Items enter an FSRS-style spaced-repetition system per skill (recognise, recall, listen, produce). Destinations unlock by mastery, never by completion count. The app is honest about time: JLPT Progress shows hour ranges, hours logged, a projected date from the learner's measured pace, and says plainly when N3/N2 target dates are not reachable. It does not score pronunciation.

Everything runs from static files on GitHub Pages: no backend, no keys, no runtime third-party requests. All learner data lives in IndexedDB; JSON backup/restore (checksummed, diffed, snapshot-protected) is the safety net.

## 2. Architecture

Vite + TypeScript (strict) + Preact/signals; hash routing; `idb` over IndexedDB (to be confirmed in PH1, ADR-003); `vite-plugin-pwa` (generateSW, prompt updates). Pure domain layer (scheduler, mastery, unlock, planner) with an injected clock; repositories are the only code touching IndexedDB; content is versioned JSON packs built by Node scripts and downloaded per chapter into the Cache API. Full layout follows `docs/F` §3. Base path is `/japanase-pathway/` (the repo name as spelled), overridable via `BASE_PATH`.

## 3. Phases

PH0 repo/tooling/PWA shell/CI/deploy · PH1 data layer + backup · PH2 content system + linter · PH3 learning engine · PH4 core UI + kana · PH5 Chapter 1 · PH6 Chapter 2 + kanji · PH7 progress/achievements/journal/professional P01–P05 · PH8 Chapters 3–4 · PH9 Chapters 5–6 + P06–P14 (gaps listed, not filled) · PH10 hardening. Exit criteria are those in `implementation_roadmap` and the kickoff prompt. Progress lives in `docs/STATUS.md`.

## 4. Problems found in the spec

1. **Roadmap mismatch.** The kickoff prompt puts the review centre and listening lab in PH5 and kanji/grammar library/announcement simulator in PH6; `implementation_roadmap` in the JSON puts review centre in PH5 but listening lab/grammar library in PH6. I follow the prompt (it is more detailed); no scope is lost.
2. **Five vs six chapters.** REQ-JNY-001 says "five chapters"; the curriculum and the prompt have six (CH06 added by design decision, ADR-010).
3. **Goal dates.** `learner_profile.targets` has N5/N4 dates null and N3/N2 July/December 2027, while REQ-ONB-001 describes defaults for N3 and N2 only. I use N3/N2 defaults and let the learner add N5/N4 dates.
4. **Empty `register` on all N3/N2 grammar points** (G3-_, G2-_). Register is mandatory for authored content, so it will be filled when each point is authored.
5. **Hours.** The spec's own feasibility table says N3 by July 2027 and N2 by December 2027 are not feasible at 60–90 min/day; the app must show that and not compress the curriculum (ground rule 10).
6. **Action versions unverified.** This session's GitHub access is limited to the one repository, so current versions of `actions/*` could not be looked up. Workflows use the versions in the spec (checkout v4, setup-node v4, upload-pages-artifact v3, deploy-pages v4). See `DECISIONS-NEEDED.md`.
7. **Lighthouse PWA category no longer exists** in the installed Lighthouse; installability and offline are asserted by Playwright instead (ADR-001).
8. **Dependency versions are newer than the spec assumed** (Preact 11, Vite 8, TypeScript 6, ESLint 10, Vitest 5). Pinned by `package-lock.json`; any API drift found is recorded in the relevant ADR.

## 5. Architecture validation (kickoff §2)

| Spike                                    | Result                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Vite+Preact+PWA under Pages base path | Done in PH0, passing: manifest scope/start_url, SW scope and hash routing under `/japanase-pathway/` (ADR-001)                          |
| 5. Offline                               | Done in PH0, passing in Playwright with `setOffline(true)` (ADR-001). Real-device check is in `docs/DEVICE-CHECKLIST.md` (PH10)         |
| 2. idb vs Dexie                          | Deferred to start of PH1 (needs a transaction-ergonomics comparison on the real schema). Default `idb` (ADR-002, proposed)              |
| 3. ts-fsrs vs in-house                   | Deferred to start of PH3, with licence and bundle-size check. Scheduler will be pure with injected clock either way (ADR-003, proposed) |
| 4. Audio speeds / voice loading          | Needs a real device; implemented in PH4/PH5 behind feature detection; ADR-004 (proposed)                                                |

Spikes 1 and 5 were done directly as the production shell and its e2e tests rather than throwaway code, so there is no `spikes/` folder.
