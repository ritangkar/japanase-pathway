// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openDb } from '../../../src/data/db';
import { initialMigration, migrateData, planMigrations, type Migration } from '../../../src/data/migrations';
import fixture from '../../fixtures/v1-snapshot.json';

/** Synthetic v1 -> v2 migration used to test the engine: adds `note` to items and a `tags` index on journal. */
const v2: Migration = {
  from: 1,
  to: 2,
  up(_db, tx) {
    tx.objectStore('journal').createIndex('kind', 'kind');
  },
  migrateData(d) {
    return { ...d, items: (d['items'] as object[]).map((i) => ({ ...i, note: '' })) };
  },
};

describe('migration plan', () => {
  it('orders migrations and rejects gaps', () => {
    expect(planMigrations(0, 2, [initialMigration, v2]).map((m) => m.to)).toEqual([1, 2]);
    expect(planMigrations(1, 2, [initialMigration, v2]).map((m) => m.to)).toEqual([2]);
    expect(() => planMigrations(0, 3, [initialMigration, v2])).toThrow(/No migration from schema version 2/);
  });
});

describe('fixture: v1 snapshot -> v2', () => {
  it('migrates data in memory without mutating the input', () => {
    const before = JSON.stringify(fixture);
    const out = migrateData(fixture, 1, 2, [initialMigration, v2]);
    expect((out['items'] as { note: string }[])[0]?.note).toBe('');
    expect(JSON.stringify(fixture)).toBe(before);
  });
  it('upgrades a live v1 database to v2, keeping data and adding the index', async () => {
    const name = `mig-${Math.random()}`;
    const v1db = await openDb({ name, version: 1, migrations: [initialMigration] });
    await v1db.put('items', fixture.items[0]);
    v1db.close();
    const db = await openDb({ name, version: 2, migrations: [initialMigration, v2] });
    expect(db.version).toBe(2);
    expect((await db.get('items', ['vocab:mizu', 'recognise'])).reps).toBe(3);
    expect([...db.transaction('journal').store.indexNames]).toContain('kind');
  });
  it('a failing migration leaves the old version intact', async () => {
    const name = `mig-${Math.random()}`;
    const v1db = await openDb({ name, version: 1, migrations: [initialMigration] });
    await v1db.put('items', fixture.items[0]);
    v1db.close();
    const broken: Migration = {
      ...v2,
      up: () => {
        throw new Error('boom');
      },
    };
    await expect(openDb({ name, version: 2, migrations: [initialMigration, broken] })).rejects.toThrow();
    const again = await openDb({ name, version: 1, migrations: [initialMigration] });
    expect(again.version).toBe(1);
    expect(await again.count('items')).toBe(1);
  });
});
