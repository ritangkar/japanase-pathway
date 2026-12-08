import { openDB, type IDBPDatabase } from 'idb';
import { DB_NAME, SCHEMA_VERSION } from './schema';
import { MIGRATIONS, planMigrations, type Migration } from './migrations';

export type Db = IDBPDatabase<unknown>;

export interface OpenOptions {
  name?: string;
  version?: number;
  migrations?: Migration[];
}

/** Opens (and if needed creates or upgrades) the database. Migrations run in order inside one versionchange transaction. */
export function openDb(opts: OpenOptions = {}): Promise<Db> {
  const { name = DB_NAME, version = SCHEMA_VERSION, migrations = MIGRATIONS } = opts;
  return openDB<unknown>(name, version, {
    async upgrade(db, oldVersion, newVersion, tx) {
      try {
        for (const m of planMigrations(oldVersion, newVersion ?? version, migrations)) await m.up(db, tx);
      } catch (e) {
        // A failed migration must abort the versionchange transaction so the old version stays intact.
        console.error('Migration failed; aborting upgrade', e);
        tx.done.catch(() => undefined); // abort rejects `done`; the open() promise reports the failure
        tx.abort();
      }
    },
    blocked() {
      console.warn('Database upgrade blocked by another open tab');
    },
  });
}
