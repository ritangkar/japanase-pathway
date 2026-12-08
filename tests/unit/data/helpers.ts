import { IDBFactory } from 'fake-indexeddb';
import { openDb } from '../../../src/data/db';
import type { Migration } from '../../../src/data/migrations';

let n = 0;
/** Fresh isolated database per call. */
export async function freshDb(opts: { migrations?: Migration[]; version?: number; name?: string } = {}) {
  (globalThis as unknown as { indexedDB: IDBFactory }).indexedDB ??= new IDBFactory();
  return openDb({ name: opts.name ?? `test-${n++}-${Math.random()}`, ...opts });
}
