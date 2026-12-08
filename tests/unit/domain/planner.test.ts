import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ADAPTIVE, needsScaffold, remedialDue, remedialItems, weaknessScore } from '../../../src/domain/adaptive';
import { DEFAULT_NEW_BUDGET, pickInterleaved, planSession, takeNew, type PlanInput } from '../../../src/domain/planner';
import { computeStreak } from '../../../src/domain/streak';

const base: PlanInput = {
  budgetMin: 60,
  dueReviews: 20,
  weakItemCount: 0,
  nextScene: { id: 'sc:D102', estMinutes: 25, newVocab: 10, newGrammar: 1 },
  newKanjiAvailable: 3,
  listeningAvailable: true,
  introducedToday: { vocab: 0, grammar: 0, kanji: 0 },
};
const kinds = (p: ReturnType<typeof planSession>) => p.segments.map((s) => s.kind);

describe('session planner', () => {
  it('puts reviews first, then the new scene, then kanji, listening, free', () => {
    const p = planSession(base);
    expect(kinds(p)).toEqual(['reviews', 'new-scene', 'kanji', 'listening', 'free']);
    expect(p.totalMinutes).toBe(60);
    expect(p.newItems).toEqual({ vocab: 10, grammar: 1, kanji: 3 });
  });
  it('enforces the new-item budget and says so', () => {
    const p = planSession({
      ...base,
      nextScene: { id: 'x', estMinutes: 25, newVocab: 20, newGrammar: 3 },
      introducedToday: { vocab: 4, grammar: 1, kanji: 3 },
    });
    expect(p.newItems).toEqual({ vocab: 8, grammar: 0, kanji: 0 });
    expect(p.notes.join()).toMatch(/limit 12/);
  });
  it('protects the time budget from a huge review backlog and skips new content', () => {
    const p = planSession({ ...base, dueReviews: 500 });
    expect(p.segments[0]).toMatchObject({ kind: 'reviews' });
    expect(kinds(p)).not.toContain('new-scene');
    expect(p.deferredReviews).toBeGreaterThan(0);
    expect(p.notes.join()).toMatch(/carry over|waits/);
  });
  it('adds a remedial block when weak items exist', () =>
    expect(kinds(planSession({ ...base, weakItemCount: 4 }))).toContain('remedial'));
  it('works with nothing to do', () => {
    const p = planSession({
      ...base,
      dueReviews: 0,
      nextScene: undefined,
      newKanjiAvailable: 0,
      listeningAvailable: false,
    });
    expect(kinds(p)).toEqual(['free']);
  });
  it('PROPERTY: never exceeds the time budget, reviews come first, new vocab within the limit', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(60, 75, 90),
        fc.integer({ min: 0, max: 400 }),
        fc.integer({ min: 0, max: 10 }),
        fc.option(
          fc.record({
            id: fc.constant('s'),
            estMinutes: fc.integer({ min: 5, max: 60 }),
            newVocab: fc.integer({ min: 0, max: 40 }),
            newGrammar: fc.integer({ min: 0, max: 4 }),
          }),
          { nil: undefined },
        ),
        fc.integer({ min: 0, max: 8 }),
        fc.boolean(),
        fc.record({
          vocab: fc.integer({ min: 0, max: 20 }),
          grammar: fc.integer({ min: 0, max: 3 }),
          kanji: fc.integer({ min: 0, max: 5 }),
        }),
        (budgetMin, dueReviews, weakItemCount, nextScene, newKanjiAvailable, listeningAvailable, introducedToday) => {
          const p = planSession({
            budgetMin,
            dueReviews,
            weakItemCount,
            nextScene,
            newKanjiAvailable,
            listeningAvailable,
            introducedToday,
          });
          const sum = p.segments.reduce((n, s) => n + s.minutes, 0);
          expect(sum).toBe(p.totalMinutes);
          expect(p.totalMinutes).toBeLessThanOrEqual(budgetMin);
          expect(p.segments.every((s) => s.minutes > 0)).toBe(true);
          if (p.segments.some((s) => s.kind === 'reviews')) expect(p.segments[0]!.kind).toBe('reviews');
          expect(p.newItems.vocab + introducedToday.vocab).toBeLessThanOrEqual(
            Math.max(DEFAULT_NEW_BUDGET.vocab, introducedToday.vocab),
          );
          expect(p.newItems.kanji).toBeLessThanOrEqual(DEFAULT_NEW_BUDGET.kanji);
          expect(p.newItems.grammar).toBeLessThanOrEqual(DEFAULT_NEW_BUDGET.grammar);
          expect((p.segments.find((s) => s.kind === 'reviews')?.count ?? 0) + p.deferredReviews).toBe(dueReviews);
        },
      ),
      { numRuns: 500 },
    );
  });
  it('takeNew and interleaving', () => {
    expect(takeNew([1, 2, 3, 4], 2)).toEqual([1, 2]);
    expect(takeNew([1], -1)).toEqual([]);
    const old = [
      { itemId: 'a', weakness: 0, due: 5 },
      { itemId: 'b', weakness: 4, due: 9 },
      { itemId: 'c', weakness: 4, due: 2 },
    ];
    expect(pickInterleaved(old, 2)).toEqual(['c', 'b']);
    expect(pickInterleaved(old, 3, new Set(['c']))).toEqual(['b', 'a']);
  });
});

const R = (rating: 1 | 2 | 3 | 4, scaffolds = 0, peeks = 0) => ({ rating, scaffolds, peeks });
describe('adaptive difficulty and weakness', () => {
  it('scaffolds after 3 consecutive misses', () => {
    expect(needsScaffold([R(1), R(1)])).toBe(false);
    expect(needsScaffold([R(1), R(1), R(1)])).toBe(true);
    expect(needsScaffold([R(1), R(1), R(3), R(1)])).toBe(false);
  });
  it('removes the scaffold after 5 clean first-try successes, not after peeks or scaffolded successes', () => {
    const miss = [R(1), R(1), R(1)];
    expect(needsScaffold([...miss, R(3), R(3), R(3), R(3)])).toBe(true);
    expect(needsScaffold([...miss, ...Array(5).fill(R(3))])).toBe(false);
    expect(needsScaffold([...miss, R(3), R(3), R(3, 1), R(3), R(3), R(3)])).toBe(true);
    expect(needsScaffold([...miss, R(3), R(3), R(3), R(3), R(3, 0, 1), R(3)])).toBe(true);
    expect(ADAPTIVE.scaffoldAfterMisses).toBe(3);
  });
  it('ranks weakness and selects remedial items', () => {
    expect(weaknessScore([R(3), R(3)])).toBe(0);
    expect(weaknessScore([R(1), R(1), R(3)], 2)).toBe(5);
    const items = [
      { itemId: 'a', weakness: 2 },
      { itemId: 'b', weakness: 6 },
      { itemId: 'c', weakness: 3 },
    ];
    expect(remedialItems(items)).toEqual(['b', 'c']);
    expect(remedialItems(items, 1)).toEqual(['b']);
  });
  it('remedial work is due within 2 sessions of flagging', () => {
    expect([0, 1, 2, 3].map((n) => remedialDue(5, 5 + n))).toEqual([false, true, true, false]);
  });
});

describe('streaks', () => {
  const D = (n: number) => new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10); // Dec 1 2026 is a Tuesday
  it('counts consecutive days and ignores an unfinished today', () => {
    expect(computeStreak([D(0), D(1), D(2)], D(2)).current).toBe(3);
    expect(computeStreak([D(0), D(1)], D(2)).current).toBe(2);
  });
  it('breaks on a missed day without freezes', () => {
    expect(computeStreak([D(0), D(1), D(3)], D(3)).current).toBe(1);
  });
  it('rest days do not break or extend the streak', () => {
    // D(2) is Thursday (Dec 3). Make Thursday a rest day.
    expect(computeStreak([D(0), D(1), D(3)], D(3), { restWeekdays: [4], freezeEvery: 7, maxFreezes: 2 }).current).toBe(
      3,
    );
  });
  it('earns a freeze every 7 days (max 2) and spends it on a missed day', () => {
    const week = Array.from({ length: 7 }, (_, i) => D(i));
    const r = computeStreak([...week, D(8)], D(8));
    expect(r.freezeDays).toEqual([D(7)]);
    expect(r.current).toBe(8);
    expect(r.freezesLeft).toBe(0);
    expect(
      computeStreak(
        Array.from({ length: 21 }, (_, i) => D(i)),
        D(20),
      ).freezesLeft,
    ).toBe(2);
  });
  it('PROPERTY: current never exceeds the number of active days and longest >= current', () => {
    fc.assert(
      fc.property(fc.uniqueArray(fc.integer({ min: 0, max: 60 }), { maxLength: 40 }), (days) => {
        const r = computeStreak(days.map(D), D(60));
        expect(r.current).toBeLessThanOrEqual(days.length);
        expect(r.longest).toBeGreaterThanOrEqual(r.current);
        expect(r.freezesLeft).toBeLessThanOrEqual(2);
      }),
    );
  });
});
