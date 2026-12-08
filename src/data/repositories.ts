import type { Db } from './db';
import type { ItemStateRecord, ReviewRecord, StoreName, StoreTypes, ProfileRecord } from './schema';

/** Typed access to one object store. UI code uses these, never IndexedDB directly. */
export function repo<K extends StoreName>(db: Db, store: K) {
  type R = StoreTypes[K];
  return {
    get: (key: IDBValidKey) => db.get(store, key) as Promise<R | undefined>,
    getAll: () => db.getAll(store) as Promise<R[]>,
    put: async (rec: R) => void (await db.put(store, rec)),
    delete: async (key: IDBValidKey) => db.delete(store, key),
    count: () => db.count(store),
  };
}

/** Review write rule: update `items` and append to `reviews` in ONE transaction. */
export async function recordReview(db: Db, state: ItemStateRecord, review: ReviewRecord): Promise<void> {
  if (review.itemId !== state.itemId || review.skill !== state.skill) {
    throw new Error('review does not match item state');
  }
  const tx = db.transaction(['items', 'reviews'], 'readwrite');
  await Promise.all([tx.objectStore('items').put(state), tx.objectStore('reviews').add(review), tx.done]);
}

/** Items whose due time is at or before `now`, oldest first. */
export async function dueItems(db: Db, now: number): Promise<ItemStateRecord[]> {
  return db.getAllFromIndex('items', 'due', IDBKeyRange.upperBound(now)) as Promise<ItemStateRecord[]>;
}

export async function getProfile(db: Db): Promise<ProfileRecord | undefined> {
  return repo(db, 'profile').get('me');
}

/** Profile edits merge into the existing record and never touch progress (REQ-PRF-002). */
export async function updateProfile(db: Db, patch: Partial<Omit<ProfileRecord, 'id'>>): Promise<ProfileRecord> {
  const tx = db.transaction('profile', 'readwrite');
  const cur = ((await tx.store.get('me')) as ProfileRecord | undefined) ?? {
    id: 'me' as const,
    name: '',
    timeBudgetMin: 60 as const,
    goalDates: { N3: '2027-07', N2: '2027-12' },
    preferences: {},
  };
  const next: ProfileRecord = { ...cur, ...patch, id: 'me' };
  await tx.store.put(next);
  await tx.done;
  return next;
}

export async function getSetting<T>(db: Db, key: string, fallback: T): Promise<T> {
  const r = await repo(db, 'settings').get(key);
  return r ? (r.value as T) : fallback;
}
export async function setSetting(db: Db, key: string, value: unknown): Promise<void> {
  await repo(db, 'settings').put({ key, value });
}

export async function getMeta<T>(db: Db, key: string): Promise<T | undefined> {
  return (await repo(db, 'meta').get(key))?.value as T | undefined;
}
export async function setMeta(db: Db, key: string, value: unknown): Promise<void> {
  await repo(db, 'meta').put({ key, value });
}

/** Creates the install id and records the schema version on first open. */
export async function initMeta(db: Db, schemaVersion: number): Promise<{ installId: string }> {
  const tx = db.transaction('meta', 'readwrite');
  let id = (await tx.store.get('installId')) as { value: string } | undefined;
  if (!id) {
    id = { value: crypto.randomUUID() };
    await tx.store.put({ key: 'installId', value: id.value });
    await tx.store.put({ key: 'installedAt', value: Date.now() });
  }
  await tx.store.put({ key: 'schemaVersion', value: schemaVersion });
  await tx.done;
  return { installId: id.value };
}
