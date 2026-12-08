import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  evaluateDestination,
  isItemLearned,
  itemScore,
  successDays,
  type DestinationEvidence,
  type DestinationRule,
  type ItemEvidence,
} from '../../../src/domain/mastery';
import { computeProgress, gatePassed, GATES, type RefChapter, type RefDestination } from '../../../src/domain/unlock';
import { newItemState, schedule, type Rating4 } from '../../../src/domain/srs';
import type { ReviewRecord } from '../../../src/data/schema';
import ref from '../../../content/reference/curriculum.json';

const T0 = Date.UTC(2026, 11, 8, 10);
const rule: DestinationRule = { minLearnedPct: 80, maxCriticalErrors: 2, listeningTask: true, readingTask: true };
const rev = (ts: number, rating: 1 | 2 | 3 | 4): ReviewRecord => ({
  itemId: 'a',
  skill: 'recall',
  ts,
  rating,
  ms: 0,
  scaffolds: 0,
  peeks: 0,
});

function evidenceFrom(steps: [Rating4, number][]): ItemEvidence {
  let s = newItemState('a', 'recall', T0);
  let now = T0;
  const reviews: ReviewRecord[] = [];
  for (const [r, gap] of steps) {
    now += gap * 60_000;
    s = schedule(s, r, now);
    reviews.push(rev(now, r));
  }
  return { itemId: 'a', requiredSkills: ['recall'], states: [s], reviews };
}

describe('item mastery', () => {
  it('needs successes on two separate days and enough stability', () => {
    const sameDay = evidenceFrom([
      [3, 0],
      [3, 30],
    ]);
    expect(successDays(sameDay.reviews)).toBe(1);
    expect(isItemLearned(sameDay)).toBe(false);
    const twoDays = evidenceFrom([
      [3, 0],
      [3, 60 * 24],
    ]);
    expect(isItemLearned(twoDays)).toBe(true);
    const failing = evidenceFrom([
      [1, 0],
      [1, 60 * 24],
    ]);
    expect(isItemLearned(failing)).toBe(false);
  });
  it('an unreviewed item is not learned and scores 0', () => {
    const ev: ItemEvidence = { itemId: 'a', requiredSkills: ['recall'], states: [], reviews: [] };
    expect(isItemLearned(ev)).toBe(false);
    expect(itemScore(ev)).toBe(0);
  });
  it('PROPERTY: a successful review never lowers the mastery score; time alone cannot (score takes no clock)', () => {
    const steps = fc.array(fc.tuple(fc.constantFrom<Rating4>(1, 2, 3, 4), fc.integer({ min: 60, max: 60 * 24 * 20 })), {
      minLength: 1,
      maxLength: 12,
    });
    fc.assert(
      fc.property(steps, fc.constantFrom<Rating4>(3, 4), fc.integer({ min: 60, max: 60 * 24 * 20 }), (hist, r, gap) => {
        const before = evidenceFrom(hist);
        const after = evidenceFrom([...hist, [r, gap]]);
        expect(itemScore(after)).toBeGreaterThanOrEqual(itemScore(before) - 1e-9);
        expect(itemScore(before)).toBe(itemScore(structuredClone(before)));
      }),
      { numRuns: 200 },
    );
  });
});

describe('destination mastery rule (M-DEFAULT)', () => {
  const ok: DestinationEvidence = {
    requiredItems: Array.from({ length: 10 }, (_, i) => ({ id: `i${i}`, learned: i < 8 })),
    sceneCompleted: true,
    criticalErrors: 2,
    listeningPassed: true,
    readingPassed: true,
  };
  it('passes exactly at the thresholds', () => expect(evaluateDestination(ok, rule).mastered).toBe(true));
  it.each([
    [
      '79% learned',
      { ...ok, requiredItems: Array.from({ length: 100 }, (_, i) => ({ id: `i${i}`, learned: i < 79 })) },
      /learned 79%/,
    ],
    ['3 critical errors', { ...ok, criticalErrors: 3 }, /critical errors/],
    ['scene incomplete', { ...ok, sceneCompleted: false }, /scene not completed/],
    ['no listening task', { ...ok, listeningPassed: false }, /listening/],
    ['no reading task', { ...ok, readingPassed: false }, /reading/],
    ['no required items', { ...ok, requiredItems: [] }, /no required items/],
  ])('fails with %s', (_n, ev, re) => {
    const v = evaluateDestination(ev, rule);
    expect(v.mastered).toBe(false);
    expect(v.failing.join()).toMatch(re);
  });

  it('PROPERTY: mastered if and only if every rule holds (independent oracle)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.boolean(), { maxLength: 30 }),
        fc.integer({ min: 0, max: 6 }),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        (learned, crit, scene, listen, read) => {
          const ev: DestinationEvidence = {
            requiredItems: learned.map((l, i) => ({ id: `i${i}`, learned: l })),
            sceneCompleted: scene,
            criticalErrors: crit,
            listeningPassed: listen,
            readingPassed: read,
          };
          const pct = learned.length ? (learned.filter(Boolean).length / learned.length) * 100 : 0;
          const expected = learned.length > 0 && pct >= 80 && scene && crit <= 2 && listen && read;
          expect(evaluateDestination(ev, rule).mastered).toBe(expected);
        },
      ),
      { numRuns: 500 },
    );
  });
});

describe('unlocking', () => {
  const dests = ref.destinations as unknown as RefDestination[];
  const chapters = ref.chapters as unknown as RefChapter[];
  const run = (mastered: string[], gateResults = {}) =>
    computeProgress({ destinations: dests, chapters, mastered: new Set(mastered), gateResults });

  it('only D101 is open at the start', () => {
    const { states } = run([]);
    expect(states['D101']).toBe('unlocked');
    expect(
      Object.entries(states)
        .filter(([, s]) => s !== 'locked')
        .map(([d]) => d),
    ).toEqual(['D101']);
  });
  it('mastering a destination opens only the next one', () => {
    const { states } = run(['D101']);
    expect(states['D101']).toBe('mastered');
    expect(states['D102']).toBe('unlocked');
    expect(states['D103']).toBe('locked');
  });
  it('Chapter 2 stays closed until the Chapter 1 gate is passed, even with every CH01 destination mastered', () => {
    const ch1 = ['D101', 'D102', 'D103', 'D104', 'D105', 'D106'];
    expect(run(ch1).states['D201']).toBe('locked');
    expect(run(ch1, { 'CH01-GATE': { mixedPct: 79, mockPct: null, criticalErrors: 0 } }).states['D201']).toBe('locked');
    expect(run(ch1, { 'CH01-GATE': { mixedPct: 85, mockPct: null, criticalErrors: 3 } }).states['D201']).toBe('locked');
    expect(run(ch1, { 'CH01-GATE': { mixedPct: 85, mockPct: null, criticalErrors: 1 } }).states['D201']).toBe(
      'unlocked',
    );
  });
  it('a gate result without mastered destinations does not open the next chapter', () => {
    expect(run(['D101'], { 'CH01-GATE': { mixedPct: 100, mockPct: null, criticalErrors: 0 } }).states['D201']).toBe(
      'locked',
    );
  });
  it('gates with a mock threshold need the mock score', () => {
    const ch2 = dests.filter((d) => d.chapter === 'CH02').map((d) => d.id);
    const m = new Set(ch2);
    expect(gatePassed('CH02-GATE', ch2, m, { mixedPct: 90, mockPct: null, criticalErrors: 0 })).toBe(false);
    expect(gatePassed('CH02-GATE', ch2, m, { mixedPct: 90, mockPct: 69, criticalErrors: 0 })).toBe(false);
    expect(gatePassed('CH02-GATE', ch2, m, { mixedPct: 90, mockPct: 70, criticalErrors: 0 })).toBe(true);
    expect(GATES['CH04-GATE']!.mockPct).toBe(75);
  });

  it('PROPERTY: no destination is ever unlocked or mastered unless its prerequisite is mastered or its gate truly passed', () => {
    const ids = dests.map((d) => d.id);
    const gateArb = fc.record({
      mixedPct: fc.integer({ min: 0, max: 100 }),
      mockPct: fc.option(fc.integer({ min: 0, max: 100 }), { nil: null }),
      criticalErrors: fc.integer({ min: 0, max: 5 }),
    });
    fc.assert(
      fc.property(
        fc.subarray(ids),
        fc.dictionary(fc.constantFrom(...chapters.map((c) => c.gate)), gateArb),
        (mastered, gateResults) => {
          const m = new Set(mastered);
          const { states, gates } = run(mastered, gateResults);
          for (const d of dests) {
            const st = states[d.id];
            if (st === 'locked') continue;
            if (d.unlock.type === 'mastery') expect(m.has(d.unlock.requires as string)).toBe(true);
            else if (d.unlock.requires !== null) {
              expect(gates[d.unlock.requires]).toBe(true);
              const ch = chapters.find((c) => c.gate === d.unlock.requires)!;
              expect(ch.destinations.every((x) => m.has(x))).toBe(true);
              const g = GATES[ch.gate]!;
              const r = gateResults[ch.gate as keyof typeof gateResults] as {
                mixedPct: number;
                mockPct: number | null;
                criticalErrors: number;
              };
              expect(r.mixedPct).toBeGreaterThanOrEqual(g.mixedPct);
              expect(r.criticalErrors).toBeLessThanOrEqual(g.maxCriticalErrors);
              if (g.mockPct !== null) expect(r.mockPct ?? -1).toBeGreaterThanOrEqual(g.mockPct);
            }
            if (st === 'mastered') expect(m.has(d.id)).toBe(true);
          }
        },
      ),
      { numRuns: 400 },
    );
  });
});
