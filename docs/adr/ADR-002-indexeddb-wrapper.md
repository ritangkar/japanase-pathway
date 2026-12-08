# ADR-002: IndexedDB wrapper

Status: proposed, to be confirmed at the start of PH1.

Default `idb` (small, promise API, transactions map directly to the backup and review-write rules). Dexie is the alternative if multi-store transactions prove awkward. The choice is made by measuring gzipped bundle size and writing the review-transaction and import-transaction code against both; result recorded here.
