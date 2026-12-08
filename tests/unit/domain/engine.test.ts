// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { freshDb } from '../data/helpers';
import {
  dueCount,
  recordGateResult,
  recordSceneResult,
  refreshProgress,
  submitReview,
  type ProgressContext,
} from '../../../src/domain/engine';
import type { RefChapter, RefDestination } from '../../../src/domain/unlock';
import ref from '../../../content/reference/curriculum.json';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 8, 10);
const rule = { minLearnedPct: 80, maxCriticalErrors: 2, listeningTask: true, readingTask: true };
const ctx: ProgressContext = {
  destinations: ref.destinations as unknown as RefDestination[],
  chapters: ref.chapters as unknown as RefChapter[],
  sceneConfig: (d) =>
    d === 'D101' || d === 'D102'
      ? { requiredItems: [{ id: 'vocab:a', skills: ['recognise', 'recall'] }], rule }
      : undefined,
};
const good = { sceneCompleted: true, criticalErrors: 0, listeningPassed: true, readingPassed: true };

describe('engine with IndexedDB', () => {
  it('submits reviews atomically and exposes due items', async () => {
    const db = await freshDb();
    const s = await submitReview(db, { itemId: 'vocab:a', skill: 'recall', rating: 3 }, T0);
    expect(s.due).toBeGreaterThan(T0);
    expect(await db.count('reviews')).toBe(1);
    expect(await dueCount(db, T0)).toBe(0);
    expect(await dueCount(db, s.due)).toBe(1);
    expect((await db.get('mastery', 'item:vocab:a')).state).toBe('learning');
  });

  it('a peek is logged and does not count as a success', async () => {
    const db = await freshDb();
    await submitReview(db, { itemId: 'vocab:a', skill: 'recall', rating: 4, peeks: 1 }, T0);
    const r = (await db.getAll('reviews'))[0];
    expect(r).toMatchObject({ rating: 2, peeks: 1 });
  });

  it('unlocks the next destination only after real mastery evidence on separate days', async () => {
    const db = await freshDb();
    const skills = ['recognise', 'recall'] as const;
    const review = async (t: number) => {
      for (const sk of skills)
        await submitReview(db, { itemId: 'vocab:a', skill: sk, rating: 3 }, t, undefined, undefined, [...skills]);
    };
    await recordSceneResult(db, 'D101', good, 100);
    await review(T0);
    // day 1: scene done and item reviewed, but only one day of successes -> not mastered, D102 still locked
    let st = await refreshProgress(db, ctx);
    expect(st['D101']).toBe('unlocked');
    expect(st['D102']).toBe('locked');
    await review(T0 + DAY + 3600_000);
    st = await refreshProgress(db, ctx);
    expect(st['D101']).toBe('mastered');
    expect(st['D102']).toBe('unlocked');
    expect(st['D103']).toBe('locked');
    expect((await db.get('progress', 'D101')).mastered).toBe(true);
  });

  it('does not unlock when the scene had too many critical errors, however well the items are known', async () => {
    const db = await freshDb();
    const skills = ['recognise', 'recall'] as const;
    for (const t of [T0, T0 + DAY + 3600_000])
      for (const sk of skills)
        await submitReview(db, { itemId: 'vocab:a', skill: sk, rating: 3 }, t, undefined, undefined, [...skills]);
    await recordSceneResult(db, 'D101', { ...good, criticalErrors: 3 }, 60);
    expect((await refreshProgress(db, ctx))['D102']).toBe('locked');
    await recordSceneResult(db, 'D101', { ...good, criticalErrors: 1 }, 90); // a retry with fewer errors counts
    expect((await refreshProgress(db, ctx))['D102']).toBe('unlocked');
  });

  it('chapter gate: stays shut without gate evidence, opens Chapter 2 with it', async () => {
    const db = await freshDb();
    const every = {
      ...ctx,
      sceneConfig: () => ({ requiredItems: [{ id: 'vocab:a', skills: ['recall' as const] }], rule }),
    };
    for (const t of [T0, T0 + DAY + 3600_000])
      await submitReview(db, { itemId: 'vocab:a', skill: 'recall', rating: 3 }, t);
    for (const d of ['D101', 'D102', 'D103', 'D104', 'D105', 'D106']) await recordSceneResult(db, d, good, 90);
    let st = await refreshProgress(db, every);
    expect(st['D106']).toBe('mastered');
    expect(st['D201']).toBe('locked');
    await recordGateResult(db, 'CH01-GATE', { mixedPct: 90, mockPct: null, criticalErrors: 0 });
    st = await refreshProgress(db, every);
    expect(st['D201']).toBe('unlocked');
    expect((await db.get('progress', 'CH01-GATE')).state).toBe('mastered');
  });
});
