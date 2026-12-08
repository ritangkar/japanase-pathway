# Deliverable F: Technical Architecture

Constraints (from the brief and your decisions): GitHub Pages static hosting, public repo, everything in the repo (code and licensed content), no backend, no API keys, offline first, IndexedDB, JSON export and import, minimal dependencies, installable PWA.

Labels: **[V]** verified in research, **[D]** decision, **[U]** unverified, to be confirmed during implementation.

## 1. Technology stack and rationale

| Concern | Decision | Why | Rejected alternatives |
|---|---|---|---|
| Build tool | **Vite** [D] | Fast, static output, simple config, first-class PWA plugin | Webpack (heavier), no-build (hard to maintain at this size) |
| Language | **TypeScript, strict** [D] | Content schemas and SRS logic benefit from types | Plain JS |
| UI layer | **Preact** (about 4 KB) with `preact/hooks` and signals [D] | Component model with tiny bundle and fast start on phones | React (larger, same API, offers no benefit here), Angular (heavy framework, dependency injection and build size not justified for a single-learner offline app), Svelte (good option; not chosen only to keep a React-like mental model for Claude Code and tooling) |
| Routing | Hash router (`#/journey/D202`) [D] | Works on GitHub Pages without 404 rewrites | History API (needs 404.html fallback) |
| State | Signals plus a repository layer over IndexedDB [D] | No global store library | Redux and similar |
| Storage | **IndexedDB** via the small `idb` wrapper (MIT) [D; confirm licence] | Promise API, small, transactions | Dexie (larger; acceptable alternative), localStorage (too small, sync) |
| PWA | **vite-plugin-pwa** (Workbox) [V exists, MIT per its repo] | Generates manifest and service worker; supports `generateSW` and `injectManifest` | Hand-written service worker (more risk) |
| SRS | **FSRS-style** scheduler; evaluate `ts-fsrs` (check licence) or implement in-house with documented parameters [U] | Better retention modelling than fixed intervals | Leitner, SM-2 (simpler; kept as fallback) |
| Audio | HTMLAudioElement or Web Audio for playback and speed control [D]; `speechSynthesis` fallback | Offline clips plus device TTS | Streaming APIs (not allowed) |
| Recording | MediaRecorder (shadowing) [D; verify iOS format support] | Learner recordings for self-check | None |
| Speech recognition | Optional `webkitSpeechRecognition` where present [V limited availability] | Transcription check only | Server STT (not allowed) |
| Fonts | WOFF2 subsets of Noto Sans/Serif JP [D] | Controls size | Full CJK fonts (several MB each) |
| Tests | Vitest (unit), Playwright (e2e on Chromium and WebKit), Lighthouse CI [D] | Covers logic, UI, installability | None |
| Lint | ESLint, Prettier, a custom content linter [D] | Quality gates | None |

Dependencies are limited to: preact, idb, workbox (through vite-plugin-pwa), and optional ts-fsrs. Build-only tools (kuromoji or similar for reading checks, svgo, subset-font) are devDependencies and do not ship.

## 2. Application architecture

```
┌────────────────────────────── Browser (installed PWA) ──────────────────────────────┐
│ UI (Preact components, routes)                                                      │
│    │                                                                                │
│ Domain layer: SceneEngine · SRSEngine · MasteryEngine · Planner · Achievements      │
│    │                                   │                                           │
│ Repositories (typed)         Content loader (packs)        Audio manager            │
│    │                                   │                         │                  │
│ IndexedDB (learner data)     Cache API + IndexedDB (packs)  Bundled clips + TTS     │
│                                                                                     │
│ Service worker: precache app shell · runtime cache for packs · update flow          │
└─────────────────────────────────────────────────────────────────────────────────────┘
          ▲ static files only
┌─────────┴──────────┐
│ GitHub Pages (CDN) │
└────────────────────┘
```
Principles: pure domain functions with injected clock and storage, so the scheduler and mastery rules are deterministic and testable; no global singletons in domain code; UI never talks to IndexedDB directly.

## 3. Repository and folder structure
```
nihon-journey/
├─ README.md  LICENSE (code MIT)  LICENSE-CONTENT (CC BY-SA 4.0)  ATTRIBUTION.md
├─ package.json  tsconfig.json  vite.config.ts  playwright.config.ts
├─ .github/workflows/ci.yml  deploy.yml
├─ docs/                      # this spec, ADRs
├─ handoff/                   # source JSON parts and merged handoff.json
├─ content/                   # SOURCE content (authored + imported), versioned
│  ├─ schema/                 # JSON Schemas
│  ├─ packs/ch01-narita/ ...  # scenes, dialogues, exercises
│  ├─ lexicon/                # vocab.json, kanji.json, grammar.json (derived data)
│  ├─ audio/                  # clips + audio-manifest.json
│  ├─ images/                 # illustrations + image-manifest.json
│  └─ licences/               # per-source licence texts and manifest
├─ scripts/                   # content pipeline: import, lint, build-packs, coverage
├─ src/
│  ├─ main.tsx  app.tsx  router.ts
│  ├─ ui/ (screens, components, theme)
│  ├─ domain/ (scene, srs, mastery, planner, achievements, jlpt)
│  ├─ data/ (db.ts, migrations/, repositories/, backup.ts)
│  ├─ content/ (loader.ts, packs.ts, validate.ts)
│  ├─ audio/ (player.ts, tts.ts, recorder.ts)
│  ├─ sw/ (service-worker.ts)       # if injectManifest
│  └─ util/
├─ public/                    # icons, manifest assets
└─ tests/ (unit, e2e, fixtures)
```
Built content packs are emitted to `dist/packs/<id>/<version>/` with hashed filenames.

## 4. PWA configuration
- `vite.config.ts`: `base: '/<repo-name>/'` for a project site [V: required for GitHub Pages project sites]; `VitePWA({ registerType: 'prompt', strategies: 'generateSW' or 'injectManifest', ... })`.
- Manifest: `name`, `short_name` ("Nihon Journey"), `start_url: '/<repo>/'`, `scope: '/<repo>/'`, `display: 'standalone'`, `theme_color: '#B23A5A'`, `background_color: '#FFFFFF'`, icons 192, 512, maskable 512, Apple touch icon 180 [D].
- Precache: app shell (html, js, css, fonts subset, core images). By default the plugin only precaches css, js and html; add `globPatterns` for woff2, svg, png, webp, json (core) [V].
- Packs and audio are **not precached automatically**; they are downloaded through an explicit "Download chapter" action using the Cache API, with progress and a size warning, so first install stays small [D].
- Update flow: `registerType: 'prompt'` so a new version never swaps in mid-scene; the app shows "Update available" in Settings and on the dashboard.
- iOS: add `apple-touch-icon` and `apple-mobile-web-app-capable` meta tags; installation instructions on onboarding [D].
- `navigator.storage.persist()` requested after install and the result displayed in Settings [D]; on iOS the home-screen app is exempt from the seven-day Safari cap, but data-loss reports exist, so backups remain primary [V].

## 5. Offline architecture
| Asset | Strategy |
|---|---|
| App shell | Precache (Workbox) |
| Content manifest | StaleWhileRevalidate; versioned |
| Packs (JSON, audio, images) | Explicit download into a dedicated cache `packs-v<N>`; CacheFirst |
| Learner data | IndexedDB only |
| Fonts subsets | Precache |
| Everything else | Network only, ignored if offline |
Behaviour when a pack is missing offline: show "Download chapter" with size; never a blank screen. Cache cleanup removes old pack versions after a successful new download.

## 6. Audio implementation
1. **Resolution order:** bundled clip (via `audio-manifest.json`) → device TTS (`speechSynthesis`, `ja-JP`) → text-only with a notice.
2. **Playback:** one audio element pool; speed control 0.7x and 1.0x using `playbackRate` with `preservesPitch`; verify behaviour on iOS [U]. Pre-generated slow clips are preferred for the first 300 core words because browser time-stretching can degrade quality.
3. **TTS:** find voices with `/ja[-_]JP/` [V: Android may use an underscore]; retry voice loading (voices can arrive after load); detect voices missing on iOS and show instructions; do not assume `getVoices()` is complete [V: iOS regression reports].
4. **Autoplay rules:** start only after a user gesture.
5. **Audio manifest entry:** `{id, textHash, file, durationMs, speaker, source, licence, attribution}`; the build verifies that `textHash` matches the displayed text (QA item 6).
6. **Recording:** `MediaRecorder` with a format check; store recordings as blobs in IndexedDB with a retention limit (default last 50), excluded from backup by default [D].
7. **Environment sounds:** short original loops, off by default after the first session.

## 7. Content model and JSON format

All content files carry `schemaVersion` (semver) and `packId`. Static content is stored apart from learner data. IDs are stable strings: `vocab:mizu`, `kanji:水`, `grammar:G5-01`, `scene:D202`, `dlg:D202-1`, `ex:D202-ex-01`.

### 7.1 Pack manifest (`content/packs/index.json`)
```json
{
  "schemaVersion": "1.0.0",
  "projectId": "nihon-journey",
  "contentVersion": "2026.12.1",
  "packs": [
    {
      "packId": "ch01-narita",
      "version": "1.0.0",
      "title": "Chapter 1: Landing in Japan",
      "destinations": ["D101", "D102", "D103", "D104", "D105", "D106"],
      "requires": ["core-lexicon@1"],
      "files": [{"path": "ch01-narita/1.0.0/pack.json", "sha256": "…", "bytes": 120345}],
      "audioBytes": 18400000,
      "licenceIds": ["LIC-ORIGINAL", "LIC-JMDICT", "LIC-TATOEBA-TEXT"]
    }
  ]
}
```

### 7.2 Vocabulary item
```json
{
  "id": "vocab:omizu",
  "schemaVersion": "1.0.0",
  "surface": "お水",
  "reading": "おみず",
  "kanjiForms": [{"text": "お水", "kanji": ["水"]}],
  "pos": ["noun"],
  "register": "polite-prefixed",
  "level": "N5",
  "glosses": [{"lang": "en", "text": "water"}],
  "image": "img:conbini-water-bottle",
  "audio": ["aud:vocab-omizu-1", "aud:vocab-omizu-1-slow"],
  "trace": {
    "stage": "S1", "chapter": "ch02", "destination": "D202",
    "scenarios": ["sc:D202-purchase"], "exercises": ["ex:D202-ex-01", "ex:D202-ex-07"]
  },
  "source": {"jmdictSeq": "1000000", "licence": "LIC-JMDICT"},
  "confusables": ["vocab:omizu-oyu"],
  "review": {"skills": ["recognise", "listen", "produce"]}
}
```
(`jmdictSeq` is a placeholder; the real sequence ID is filled by the import script.)

### 7.3 Kanji item
```json
{
  "id": "kanji:水",
  "character": "水",
  "meanings": ["water"],
  "readings": {"on": ["スイ"], "kun": ["みず"]},
  "strokeCount": 4,
  "strokeData": "kvg:06c34",
  "level": "N5",
  "examples": [{"word": "お水", "reading": "おみず", "vocab": "vocab:omizu"}],
  "exercises": ["ex:K-水-rec", "ex:K-水-read"],
  "trace": {"stage": "S1", "chapter": "ch02", "destination": "D202"},
  "source": {"kanjidic2": true, "kanjivg": true, "licence": ["LIC-KANJIDIC2", "LIC-KANJIVG"]}
}
```

### 7.4 Grammar point
```json
{
  "id": "grammar:G5-01",
  "pattern": "X は Y です",
  "level": "N5",
  "register": "polite",
  "summary": "Says what X is or what it is like, politely.",
  "notes": [{"lang": "en", "text": "は marks the topic; です makes the sentence polite."}],
  "examples": ["sent:G5-01-1", "sent:G5-01-2"],
  "firstScene": "D101",
  "recycledIn": ["D102", "D104"],
  "exercises": ["ex:G5-01-1"]
}
```

### 7.5 Scene with dialogue and branching
```json
{
  "id": "scene:D202",
  "destination": "D202",
  "objectives": [
    {"id": "obj:D202-1", "text": "Buy items and answer the cashier's questions"},
    {"id": "obj:D202-2", "text": "Understand quantities and prices"}
  ],
  "stages": ["explore", "observe", "listen", "understand", "interact", "practise", "retain", "progress"],
  "dialogues": [{
    "id": "dlg:D202-1",
    "turns": [
      {"id": "t1", "speaker": "clerk", "ja": "袋はいりますか。", "reading": "ふくろはいりますか。", "register": "polite", "audio": "aud:D202-1-t1"},
      {"id": "t2", "speaker": "player", "choices": [
        {"id": "c1", "ja": "はい、お願いします。", "correct": true, "next": "t3", "consequence": "bag-added"},
        {"id": "c2", "ja": "いいえ、大丈夫です。", "correct": true, "next": "t3", "consequence": "no-bag"},
        {"id": "c3", "ja": "ありがとうございました。", "correct": false, "next": "t2-retry", "consequence": "cashier-confused"}
      ]},
      {"id": "t3", "speaker": "clerk", "ja": "お弁当は温めますか。", "reading": "おべんとうはあたためますか。", "register": "polite", "audio": "aud:D202-1-t3"}
    ]
  }],
  "mastery": {"requiredItems": ["vocab:omizu", "vocab:fukuro", "grammar:G5-14"], "minLearnedPct": 80, "maxCriticalErrors": 2}
}
```

### 7.6 Exercise
```json
{
  "id": "ex:D202-ex-01",
  "type": "image-recognition",
  "skill": "recognise",
  "prompt": {"image": "img:conbini-water-bottle", "audio": "aud:vocab-omizu-1"},
  "options": ["お水", "お茶", "お酒", "お湯"],
  "answer": [0],
  "distractorRule": "same-category",
  "targets": ["vocab:omizu"],
  "feedback": {"wrong": "お茶 is tea; look at the clear liquid in the bottle."}
}
```
(`お湯` is hot water; this makes a pedagogically useful distractor, flagged as a confusable.)

### 7.7 Audio manifest entry
```json
{
  "id": "aud:D202-1-t1",
  "textHash": "sha256:…",
  "file": "audio/D202/D202-1-t1.opus",
  "durationMs": 1850,
  "speaker": "synthetic-voice-A",
  "source": "pre-generated-open-model",
  "licence": "LIC-AUDIO-GEN",
  "attribution": ""
}
```
Audio source for bundled clips is **to be decided** (open TTS model licence check, or only licensed Tatoeba clips with CC BY or CC BY-SA) [U].

## 8. IndexedDB schema (database `nihon-journey`, version 1)

| Store | Key | Indexes | Content |
|---|---|---|---|
| `profile` | `id` ("me") | n/a | name, timeBudgetMin, goalDates, preferences |
| `settings` | `key` | n/a | audio, theme, furigana, romaji, SRS parameters |
| `items` | `[itemId, skill]` | `due`, `itemId`, `state` | SRS state per item and skill: stability, difficulty, due, lastReview, reps, lapses, state |
| `reviews` | auto | `itemId`, `ts` | review log: itemId, skill, rating, ms, scaffolds, peeks |
| `mastery` | `id` (`item:…` or `dest:…`) | `type` | mastery score and state |
| `progress` | `destinationId` | `state` | unlock state, mastered flag, attempts, best scene score |
| `sessions` | `id` | `date` | start, end, minutesActive, plan, completed |
| `achievements` | `id` | n/a | earnedAt, evidence |
| `journal` | auto | `ts` | entries, memories, stamps |
| `notes` | auto | `ts` | content issues reported |
| `packs` | `packId` | n/a | installed versions, sizes, hashes |
| `recordings` | auto | `ts` | blobs, linked audio ids (excluded from backup by default) |
| `meta` | `key` | n/a | schemaVersion, lastBackupAt, installId, persistGranted |

Rules: all writes inside transactions; review writes update `items` and append to `reviews` in the same transaction.

## 9. Migrations
- `db.ts` exports `SCHEMA_VERSION` and an ordered list of migrations `{from, to, up(tx)}`; `onupgradeneeded` runs them in order.
- Every migration has a fixture test (old-version snapshot to new-version snapshot).
- Backups carry `schemaVersion`; import runs the same migrations on the imported data in memory before writing.
- Content packs have their own semantic versions; a pack upgrade that removes an item ID triggers an **ID remap table** so SRS state survives, and a content lint fails the build if an ID is removed without a remap entry.

## 10. Backup and restoration

### 10.1 Format
```json
{
  "format": "nihon-journey-backup",
  "formatVersion": 1,
  "schemaVersion": 1,
  "appVersion": "1.0.0",
  "createdAt": "2026-12-08T10:00:00Z",
  "installId": "…",
  "contentVersions": {"ch01-narita": "1.0.0"},
  "includes": {"recordings": false},
  "data": {"profile": {}, "settings": {}, "items": [], "reviews": [], "mastery": [], "progress": [], "sessions": [], "achievements": [], "journal": [], "notes": []},
  "checksum": "sha256:…"
}
```
`checksum` is the SHA-256 of the canonical JSON of `data` (sorted keys). Export file name: `nihon-journey-backup-YYYYMMDD-HHmm.json`.

### 10.2 Procedure
Export: read all stores in one read transaction, build and checksum, download as a Blob, record `lastBackupAt`. Share sheet on mobile where supported.
Import: parse, validate format, version, and checksum; migrate in memory; show a diff summary (counts, newest review, goal dates); require confirmation; write inside **one transaction** after saving the previous state to an automatic "pre-import snapshot" kept for 7 days; never partial-write. On failure, nothing changes.
Reminders: after 7 days without a backup (iOS Safari risk) and after each chapter gate. Optional file auto-save via the File System Access API where available [C].

## 11. Asset management
- Images: SVG for illustrations (svgo), AVIF or WebP for photos at two sizes; lazy-loaded; all with manifest entries (`id`, `source`, `licence`, `attribution`, `alt`).
- Audio: Opus in Ogg or WebM and AAC fallback for Safari [U: confirm formats supported by installed iOS Safari]; target 24 kbps mono for speech.
- Budgets: total site 300 MB; any pack 40 MB; first-load JS 200 KB gzipped; CI fails if exceeded.
- Licence guard: CI script `scripts/check-licences` fails when any file under `content/` lacks a manifest entry with a licence id, and when a licence id is not in `content/licences/index.json`.

## 12. Content pipeline
1. `import-jmdict` and `import-kanjidic` from jmdict-simplified JSON (build-time) into `content/lexicon/` with only the subset used by lessons.
2. `build-kanji-strokes` extracts KanjiVG SVGs for used kanji.
3. `lint-content` runs schema validation, traceability, reading checks, register lint, exercise quality checks.
4. `build-audio` generates or ingests audio and writes the audio manifest with text hashes.
5. `build-packs` emits hashed pack files and `index.json`.
6. `coverage` writes `coverage.json` (per level: vocabulary, grammar, kanji with scenes, exercises, audio).
Pipeline scripts run in CI and locally; none runs in the browser.

## 13. Testing strategy
| Layer | Tool | What |
|---|---|---|
| Unit | Vitest | SRS scheduling, mastery rules, unlock logic, planner, kana normalisation, answer matching, migrations, backup checksum |
| Content | Custom lint | Schemas, traceability, readings, audio hashes, distractors, licence manifest |
| Integration | Vitest plus fake-indexeddb | Repositories, review transactions |
| E2E | Playwright (Chromium, WebKit) | Onboarding, scene completion, unlock gating, offline reload, backup then restore |
| PWA | Lighthouse CI plus Playwright | Installability, service worker control, offline start |
| Accessibility | axe-core in Playwright | Contrast, labels, focus |
| Device | Manual checklist on a real Android and iPhone | Install, offline, TTS voice, recording, speech recognition, storage persistence |
| Performance | Lighthouse budgets | FCP, TTI, bundle size |
Key invariants (property tests): review never produces a due date in the past; mastery never decreases because of time alone; import then export yields an equal checksum; unlock never occurs when mastery rules fail.

## 14. Deployment architecture and CI
- GitHub Pages, source "GitHub Actions".
- Workflow outline (action versions to be re-checked at implementation [U]):
```yaml
name: deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint && npm run test
      - run: npm run content:check
      - run: npm run build
      - run: npm run budget
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.deployment.outputs.page_url }}' }
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```
- Pages limits to design around [V]: site up to 1 GB, soft limit 100 GB/month, deployments time out at 10 minutes, soft limit of 10 builds per hour.
- Pull request workflow runs tests, content checks, Playwright, and Lighthouse without deploying.
- Releases tagged `vX.Y.Z`; content versions tagged separately.

## 15. Browser capability limitations (summary)
See Deliverable A section 9. Engineering consequences:
- Speaking features degrade gracefully (REQ-SPK-003).
- iOS storage and TTS voices need device verification before release.
- Background audio is untested [U]; do not depend on it.
- Install prompt differs: Android `beforeinstallprompt`; iOS manual.

## 16. Security and privacy
No third-party scripts, no analytics, no network calls except static assets, strict Content Security Policy via `<meta>` (GitHub Pages cannot set headers), no secrets in the repo, learner data never leaves the device. The public repo contains only code and licensed content; **no personal learner data is committed**; backup files are `.gitignore`d (`*backup*.json`).

## 17. Architecture decision records to create
ADR-001 Preact vs React vs Svelte · ADR-002 Hash routing · ADR-003 IndexedDB wrapper · ADR-004 SRS algorithm · ADR-005 Pack download strategy · ADR-006 Audio source · ADR-007 Licence handling in a public repo · ADR-008 Backup format and snapshots · ADR-009 Speech recognition as optional · ADR-010 Chapter 6 scope addition.

## 18. Open technical questions [U]
FSRS library licence and parameters; best Japanese audio source; pitch accent data source and licence; iOS MediaRecorder format; font subset pipeline licence; whether `ts-fsrs` fits the bundle budget; exact JLPT list reconstruction source and licence.
