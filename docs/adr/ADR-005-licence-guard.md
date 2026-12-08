# ADR-005: Licence guard for a public repository

Status: accepted (PH0)

`content/licences/index.json` lists permitted licence ids (from `licensing.licenceIds`); `content/licences/manifest.json` maps path globs (exact path or `folder/**`) to a licence id. `scripts/check-licences.mjs` fails if any file under `content/` has no entry, an entry names an unknown id, or an entry uses `LIC-NONE`. Unit-tested in `tests/unit/licences.test.ts`; run by `npm run content:check` in CI. PH2 extends this to per-clip and per-image records. Not legal advice (see spec disclaimer).
