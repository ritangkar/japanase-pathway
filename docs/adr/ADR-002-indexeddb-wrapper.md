# ADR-002: IndexedDB wrapper

Status: accepted (PH1)

Decision: `idb`. Measured gzipped, minimal bundle with the open call: `idb` 1.4 KB, Dexie 32.7 KB (of the 200 KB first-load budget). `idb` transactions map directly onto the two rules that matter: review writes (`items` + `reviews`) and the single-transaction import. Licence: `idb` is **ISC** (the spec assumed MIT; ISC is equally permissive and compatible with the MIT code licence). Dexie is Apache-2.0.

Design notes

- `src/data/schema.ts` holds the 13 stores of `indexeddb` in the spec. `reviews`, `journal`, `notes`, `recordings` use an inline auto-increment `id` so ids survive backup/restore.
- Migrations (`src/data/migrations.ts`) carry both a structural `up` and a pure `migrateData` for in-memory migration of imported backups. A failing `up` aborts the versionchange transaction, leaving the old version intact (tested).
- Only v1 exists, so the migration tests use a synthetic v1→v2 migration and a v1 fixture snapshot to prove the engine; the first real migration must add its own fixture test.
- Backup covers `profile, settings, items, reviews, mastery, progress, sessions, achievements, journal, notes`. Not included: `packs` (re-downloadable), `recordings` (opt-in later; `includes.recordings` is always false in v1), `meta` (per install; the install id is not restored).
- Import runs snapshot + clear + write in ONE transaction; the snapshot (previous data) is stored in `meta.preImportSnapshot` with a 7-day expiry. `restoreSnapshot` is itself an import, so it is also snapshotted and atomic.
