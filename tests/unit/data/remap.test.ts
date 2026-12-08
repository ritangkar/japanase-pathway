// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import { applyRemap, resolveRemap } from '../../../src/data/remap';
import { recordReview } from '../../../src/data/repositories';

const st = (itemId: string, reps: number) => ({
  itemId,
  skill: 'recall' as const,
  state: 'review' as const,
  stability: 1,
  difficulty: 1,
  due: 5,
  lastReview: 1,
  reps,
  lapses: 0,
});

describe('ID remap', () => {
  it('follows chains and survives cycles', () => {
    expect(resolveRemap({ a: 'b', b: 'c' }, 'a')).toBe('c');
    expect(resolveRemap({ a: 'b', b: 'a' }, 'a')).toBe('a');
  });
  it('moves item state, reviews and mastery to the new id atomically', async () => {
    const db = await freshDb();
    await recordReview(db, st('vocab:old', 3), {
      itemId: 'vocab:old',
      skill: 'recall',
      ts: 1,
      rating: 3,
      ms: 1,
      scaffolds: 0,
      peeks: 0,
    });
    await db.put('mastery', { id: 'item:vocab:old', type: 'item', score: 0.7, state: 'learning' });
    expect(await applyRemap(db, { 'vocab:old': 'vocab:new' })).toBe(1);
    expect(await db.get('items', ['vocab:old', 'recall'])).toBeUndefined();
    expect((await db.get('items', ['vocab:new', 'recall'])).reps).toBe(3);
    expect((await db.getAll('reviews'))[0].itemId).toBe('vocab:new');
    expect((await db.get('mastery', 'item:vocab:new')).score).toBe(0.7);
    expect(await applyRemap(db, { 'vocab:old': 'vocab:new' })).toBe(0); // idempotent
  });
  it('keeps the stronger state when the target already has progress', async () => {
    const db = await freshDb();
    await db.put('items', st('vocab:old', 5));
    await db.put('items', st('vocab:new', 2));
    await applyRemap(db, { 'vocab:old': 'vocab:new' });
    expect((await db.get('items', ['vocab:new', 'recall'])).reps).toBe(5);
    expect(await db.count('items')).toBe(1);
  });
});
