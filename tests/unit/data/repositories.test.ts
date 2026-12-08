// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import {
  dueItems,
  getMeta,
  initMeta,
  recordReview,
  repo,
  updateProfile,
  getSetting,
  setSetting,
} from '../../../src/data/repositories';
import { STORE_NAMES } from '../../../src/data/schema';

const item = (itemId: string, due: number) => ({
  itemId,
  skill: 'recognise' as const,
  state: 'review' as const,
  stability: 1,
  difficulty: 5,
  due,
  lastReview: 0,
  reps: 1,
  lapses: 0,
});

describe('schema v1', () => {
  it('creates all 13 stores', async () => {
    const db = await freshDb();
    expect([...db.objectStoreNames].sort()).toEqual([...STORE_NAMES].sort());
    expect(STORE_NAMES).toHaveLength(13);
  });
  it('items has due, itemId and state indexes', async () => {
    const db = await freshDb();
    const names = [...db.transaction('items').store.indexNames].sort();
    expect(names).toEqual(['due', 'itemId', 'state']);
  });
});

describe('repositories', () => {
  it('records a review atomically (items + reviews)', async () => {
    const db = await freshDb();
    await recordReview(db, item('vocab:a', 100), {
      itemId: 'vocab:a',
      skill: 'recognise',
      ts: 1,
      rating: 3,
      ms: 900,
      scaffolds: 0,
      peeks: 0,
    });
    expect(await repo(db, 'items').count()).toBe(1);
    expect(await repo(db, 'reviews').count()).toBe(1);
  });
  it('writes nothing if the review transaction fails', async () => {
    const db = await freshDb();
    const bad = {
      itemId: 'vocab:a',
      skill: 'recognise' as const,
      ts: 1,
      rating: 3 as const,
      ms: 1,
      scaffolds: 0,
      peeks: 0,
      id: 1,
    };
    await recordReview(db, item('vocab:a', 100), bad);
    // same explicit review id again -> ConstraintError on add; the item update must roll back too
    await expect(recordReview(db, item('vocab:a', 999), bad)).rejects.toThrow();
    expect((await repo(db, 'items').get(['vocab:a', 'recognise']))?.due).toBe(100);
  });
  it('lists due items oldest first', async () => {
    const db = await freshDb();
    for (const [id, due] of [
      ['b', 50],
      ['a', 10],
      ['c', 500],
    ] as const)
      await repo(db, 'items').put(item(id, due));
    expect((await dueItems(db, 100)).map((i) => i.itemId)).toEqual(['a', 'b']);
  });
  it('profile edits merge without touching progress', async () => {
    const db = await freshDb();
    await repo(db, 'progress').put({
      destinationId: 'D101',
      state: 'unlocked',
      mastered: false,
      attempts: 1,
      bestSceneScore: 80,
    });
    await updateProfile(db, { name: 'A' });
    const p = await updateProfile(db, { timeBudgetMin: 90 });
    expect(p.name).toBe('A');
    expect(p.timeBudgetMin).toBe(90);
    expect(await repo(db, 'progress').count()).toBe(1);
  });
  it('settings and meta', async () => {
    const db = await freshDb();
    expect(await getSetting(db, 'theme', 'light')).toBe('light');
    await setSetting(db, 'theme', 'dark');
    expect(await getSetting(db, 'theme', 'light')).toBe('dark');
    const { installId } = await initMeta(db, 1);
    expect((await initMeta(db, 1)).installId).toBe(installId);
    expect(await getMeta(db, 'schemaVersion')).toBe(1);
  });
});
