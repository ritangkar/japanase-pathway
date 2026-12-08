// @vitest-environment node
import 'fake-indexeddb/auto';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import {
  BackupError,
  backupReminderDue,
  canonicalJson,
  checksumOf,
  diffSummary,
  exportBackup,
  getPreImportSnapshot,
  importBackup,
  parseBackup,
  purgeExpiredSnapshot,
  restoreSnapshot,
} from '../../../src/data/backup';
import { BACKUP_STORES } from '../../../src/data/schema';
import { getMeta, repo } from '../../../src/data/repositories';
import fixture from '../../fixtures/v1-snapshot.json';
import type { Db } from '../../../src/data/db';

const opts = { appVersion: 'test', now: () => Date.UTC(2026, 11, 8, 10, 0) };

async function seed(db: Db, data: Record<string, unknown[]> = fixture as never) {
  for (const s of BACKUP_STORES) for (const row of data[s] ?? []) await db.put(s, row);
}
async function dump(db: Db) {
  const out: Record<string, unknown[]> = {};
  for (const s of BACKUP_STORES) out[s] = await db.getAll(s);
  return out;
}

describe('canonical JSON and checksum', () => {
  it('sorts keys recursively and is order independent', async () => {
    expect(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: null } })).toBe(
      '{"a":{"c":null,"d":[2,{"y":2,"z":1}]},"b":1}',
    );
    expect(await checksumOf({ a: [{ x: 1, y: 2 }] })).toBe(await checksumOf({ a: [{ y: 2, x: 1 }] }));
  });
});

describe('export / import', () => {
  it('exports the documented format with file name and lastBackupAt', async () => {
    const db = await freshDb();
    await seed(db);
    const { file, name } = await exportBackup(db, opts);
    expect(name).toBe('nihon-journey-backup-20261208-1000.json');
    expect(file).toMatchObject({
      format: 'nihon-journey-backup',
      formatVersion: 1,
      schemaVersion: 1,
      includes: { recordings: false },
    });
    expect(file.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(Object.keys(file.data).sort()).toEqual([...BACKUP_STORES].sort());
    expect(await getMeta(db, 'lastBackupAt')).toBe(opts.now());
  });

  it('never exports recordings, packs or meta', async () => {
    const db = await freshDb();
    await db.put('recordings', { ts: 1, audioId: 'a', blob: new Blob(['x']) });
    const { file } = await exportBackup(db, opts);
    expect(file.data).not.toHaveProperty('recordings');
    expect(file.data).not.toHaveProperty('meta');
    expect(file.data).not.toHaveProperty('packs');
  });

  it('round trip restores identical data', async () => {
    const a = await freshDb();
    await seed(a);
    const { text } = await exportBackup(a, opts);
    const b = await freshDb();
    await importBackup(b, await parseBackup(text), { confirmed: true });
    expect(await dump(b)).toEqual(await dump(a));
  });

  it('PROPERTY: export then import yields an equal checksum', async () => {
    const json = fc.jsonValue({ maxDepth: 2 }).filter((v) => JSON.stringify(v) !== undefined);
    const arb = fc.record({
      names: fc.array(fc.string(), { maxLength: 4 }),
      prefs: fc.dictionary(fc.string({ maxLength: 6 }), json, { maxKeys: 4 }),
      reviews: fc.array(
        fc.record({ ts: fc.integer({ min: 0, max: 2e12 }), rating: fc.constantFrom(1, 2, 3, 4), x: json }),
        { maxLength: 5 },
      ),
      items: fc.uniqueArray(
        fc.tuple(
          fc.string({ minLength: 1, maxLength: 5 }),
          fc.constantFrom('recognise', 'recall', 'listen', 'produce'),
        ),
        {
          maxLength: 5,
          selector: (t) => t.join('|'),
        },
      ),
      journal: fc.array(fc.record({ ts: fc.integer({ min: 0, max: 2e12 }), text: fc.string() }), { maxLength: 4 }),
    });
    await fc.assert(
      fc.asyncProperty(arb, async (g) => {
        const a = await freshDb();
        await seed(a, {
          profile: g.names.slice(0, 1).map((name) => ({ id: 'me', name, preferences: g.prefs })),
          settings: Object.entries(g.prefs).map(([key, value]) => ({ key, value })),
          items: g.items.map(([itemId, skill], i) => ({ itemId, skill, due: i, state: 'new' })),
          reviews: g.reviews.map((r, i) => ({
            id: i + 1,
            itemId: 'v',
            skill: 'recall',
            ms: 1,
            scaffolds: 0,
            peeks: 0,
            ...r,
          })),
          journal: g.journal.map((j, i) => ({ id: i + 1, kind: 'entry', ...j })),
        });
        const first = await exportBackup(a, opts);
        const b = await freshDb();
        await importBackup(b, await parseBackup(first.text), { confirmed: true });
        const second = await exportBackup(b, opts);
        expect(second.file.checksum).toBe(first.file.checksum);
      }),
      { numRuns: 60 },
    );
  });
});

describe('validation', () => {
  const good = async () => {
    const db = await freshDb();
    await seed(db);
    return (await exportBackup(db, opts)).file;
  };
  const code = async (text: string) => parseBackup(text).catch((e: BackupError) => e.code);

  it('rejects bad input with specific codes', async () => {
    const f = await good();
    expect(await code('{nope')).toBe('not-json');
    expect(await code('{"format":"other"}')).toBe('wrong-format');
    expect(await code(JSON.stringify({ ...f, formatVersion: 9 }))).toBe('unsupported-format-version');
    expect(await code(JSON.stringify({ ...f, schemaVersion: 2 }))).toBe('newer-schema');
    const tampered = structuredClone(f);
    (tampered.data['profile'] as { name: string }[])[0]!.name = 'Evil';
    expect(await code(JSON.stringify(tampered))).toBe('bad-checksum');
    const keyless = structuredClone(f);
    (keyless.data['items'] as object[]).push({ skill: 'recall' });
    keyless.checksum = await checksumOf(keyless.data);
    expect(await code(JSON.stringify(keyless))).toBe('bad-data');
    const missing = structuredClone(f);
    delete missing.data['notes'];
    missing.checksum = await checksumOf(missing.data);
    expect(await code(JSON.stringify(missing))).toBe('bad-data');
  });

  it('refuses to import without confirmation', async () => {
    const db = await freshDb();
    const parsed = await parseBackup(JSON.stringify(await good()));
    await expect(importBackup(db, parsed, { confirmed: false })).rejects.toMatchObject({ code: 'no-confirmation' });
    expect((await dump(db))['items']).toHaveLength(0);
  });
});

describe('diff, snapshot and failure injection', () => {
  it('diff summary shows counts, newest review and goal dates', async () => {
    const src = await freshDb();
    await seed(src);
    const parsed = await parseBackup((await exportBackup(src, opts)).text);
    const dst = await freshDb();
    await repo(dst, 'journal').put({ ts: 1, kind: 'entry', text: 'x' });
    const d = await diffSummary(dst, parsed);
    expect(d.stores['items']).toEqual({ current: 0, incoming: 1 });
    expect(d.stores['journal']).toEqual({ current: 1, incoming: 1 });
    expect(d.newestReview).toEqual({ current: null, incoming: 1700000000000 });
    expect(d.goalDates.incoming).toEqual({ N3: '2027-07', N2: '2027-12' });
    expect(d.identical).toBe(false);
  });

  it('saves a 7-day pre-import snapshot of the previous data and can restore it', async () => {
    const src = await freshDb();
    await seed(src);
    const parsed = await parseBackup((await exportBackup(src, opts)).text);
    const dst = await freshDb();
    await repo(dst, 'achievements').put({ id: 'old', earnedAt: 5, evidence: null });
    await importBackup(dst, parsed, { confirmed: true, now: () => 1000 });
    expect(await dst.count('achievements')).toBe(0);
    const snap = await getPreImportSnapshot(dst);
    expect(snap?.expiresAt).toBe(1000 + 7 * 86400000);
    expect((snap?.data['achievements'] as unknown[]).length).toBe(1);
    await restoreSnapshot(dst, 2000);
    expect(await dst.getAll('achievements')).toEqual([{ id: 'old', earnedAt: 5, evidence: null }]);
    expect(await dst.count('items')).toBe(0);
  });

  it('purges the snapshot only after 7 days', async () => {
    const src = await freshDb();
    await seed(src);
    const parsed = await parseBackup((await exportBackup(src, opts)).text);
    const dst = await freshDb();
    await importBackup(dst, parsed, { confirmed: true, now: () => 0 });
    expect(await purgeExpiredSnapshot(dst, 6 * 86400000)).toBe(false);
    expect(await purgeExpiredSnapshot(dst, 7 * 86400000)).toBe(true);
    expect(await getPreImportSnapshot(dst)).toBeUndefined();
  });

  it('FAILURE INJECTION: a failure after any store write leaves data and snapshot untouched', async () => {
    const src = await freshDb();
    await seed(src);
    const parsed = await parseBackup((await exportBackup(src, opts)).text);
    for (let failAt = 0; failAt < BACKUP_STORES.length; failAt++) {
      const dst = await freshDb();
      await repo(dst, 'achievements').put({ id: 'keep', earnedAt: 1, evidence: null });
      await repo(dst, 'items').put({
        itemId: 'old',
        skill: 'recall',
        state: 'new',
        stability: 0,
        difficulty: 0,
        due: 0,
        lastReview: null,
        reps: 0,
        lapses: 0,
      });
      const before = await dump(dst);
      let n = 0;
      await expect(
        importBackup(dst, parsed, {
          confirmed: true,
          afterStoreWrite: () => {
            if (n++ === failAt) throw new Error('injected');
          },
        }),
      ).rejects.toThrow('injected');
      expect(await dump(dst)).toEqual(before);
      expect(await getPreImportSnapshot(dst)).toBeUndefined();
    }
  });

  it('FAILURE INJECTION: an unwritable row (not cloneable) aborts everything', async () => {
    const dst = await freshDb();
    await repo(dst, 'achievements').put({ id: 'keep', earnedAt: 1, evidence: null });
    const parsed = {
      file: { createdAt: '' } as never,
      data: Object.fromEntries(BACKUP_STORES.map((s) => [s, [] as unknown[]])) as Record<string, unknown[]>,
    };
    parsed.data['achievements'] = [{ id: 'new', earnedAt: 2, evidence: () => 1 }];
    await expect(importBackup(dst, parsed, { confirmed: true })).rejects.toThrow();
    expect(await dst.getAll('achievements')).toEqual([{ id: 'keep', earnedAt: 1, evidence: null }]);
  });
});

describe('backup reminders', () => {
  const day = 86400000;
  it('due after 7 days since last backup or install, or after a gate', () => {
    expect(backupReminderDue({ lastBackupAt: 0 }, 6 * day)).toBe(false);
    expect(backupReminderDue({ lastBackupAt: 0 }, 7 * day)).toBe(true);
    expect(backupReminderDue({ installedAt: 0 }, 7 * day)).toBe(true);
    expect(backupReminderDue({ lastBackupAt: 5, lastGateAt: 10 }, 11)).toBe(true);
    expect(backupReminderDue({ lastBackupAt: 10, lastGateAt: 5 }, 11)).toBe(false);
    expect(backupReminderDue({}, 99 * day)).toBe(false);
  });
});
