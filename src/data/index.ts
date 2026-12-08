import { openDb, type Db } from './db';
import { purgeExpiredSnapshot } from './backup';
import { initMeta } from './repositories';
import { SCHEMA_VERSION } from './schema';

export * from './schema';
export * from './repositories';
export * from './backup';
export { openDb, type Db } from './db';

let dbPromise: Promise<Db> | undefined;

/** The app-wide database handle. Opens once, initialises meta, purges an expired pre-import snapshot. */
export function getDb(): Promise<Db> {
  dbPromise ??= openDb().then(async (db) => {
    await initMeta(db, SCHEMA_VERSION);
    await purgeExpiredSnapshot(db);
    return db;
  });
  return dbPromise;
}
