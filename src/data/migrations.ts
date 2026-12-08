import type { IDBPDatabase, IDBPTransaction } from 'idb';
import { STORE_DEFS, STORE_NAMES, type StoreName } from './schema';

/** A snapshot of learner data keyed by store name, as stored in a backup's `data`. */
export type DataSnapshot = Record<string, unknown[] | Record<string, unknown>>;

export interface Migration {
  from: number;
  to: number;
  /** Structural change to the live database, run inside the versionchange transaction. */
  up: (db: IDBPDatabase<unknown>, tx: IDBPTransaction<unknown, string[], 'versionchange'>) => void | Promise<void>;
  /** The same change applied to an in-memory snapshot (used for importing older backups). Pure. */
  migrateData: (data: DataSnapshot) => DataSnapshot;
}

/** Version 0 -> 1 creates every store. Later migrations are appended here. */
export const initialMigration: Migration = {
  from: 0,
  to: 1,
  up(db) {
    for (const name of STORE_NAMES) {
      const def = STORE_DEFS[name as StoreName];
      const store = db.createObjectStore(name, { keyPath: def.keyPath, autoIncrement: def.autoIncrement });
      for (const [idx, path] of Object.entries(def.indexes ?? {})) store.createIndex(idx, path);
    }
  },
  migrateData: (d) => d,
};

export const MIGRATIONS: Migration[] = [initialMigration];

export function planMigrations(from: number, to: number, list: Migration[] = MIGRATIONS): Migration[] {
  const plan: Migration[] = [];
  let v = from;
  while (v < to) {
    const m = list.find((x) => x.from === v);
    if (!m) throw new Error(`No migration from schema version ${v}`);
    plan.push(m);
    v = m.to;
  }
  if (v !== to) throw new Error(`Migrations overshoot target version ${to}`);
  return plan;
}

export function migrateData(
  data: DataSnapshot,
  from: number,
  to: number,
  list: Migration[] = MIGRATIONS,
): DataSnapshot {
  return planMigrations(from, to, list).reduce((d, m) => m.migrateData(d), structuredClone(data));
}
