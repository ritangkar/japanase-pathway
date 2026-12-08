import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { effectiveRating, newItemState, retrievability, schedule, type Rating4 } from '../../../src/domain/srs';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 8);
const rating = fc.constantFrom<Rating4>(1, 2, 3, 4);

describe('SRS scheduler', () => {
  it('is deterministic for equal inputs', () => {
    const a = schedule(newItemState('vocab:a', 'recall', T0), 3, T0);
    const b = schedule(newItemState('vocab:a', 'recall', T0), 3, T0);
    expect(a).toEqual(b);
  });
  it('spaces successful reviews further apart each time', () => {
    let s = newItemState('vocab:a', 'recall', T0);
    let now = T0;
    const gaps: number[] = [];
    for (let i = 0; i < 4; i++) {
      s = schedule(s, 3, now);
      gaps.push(Math.round((s.due - now) / DAY));
      now = s.due;
    }
    expect(gaps[1]!).toBeGreaterThan(gaps[0]!);
    expect(gaps[3]!).toBeGreaterThan(gaps[1]!);
  });
  it('a lapse shortens the interval and counts', () => {
    let s = schedule(newItemState('vocab:a', 'recall', T0), 3, T0);
    s = schedule(s, 3, s.due);
    const before = s.stability;
    const lapsed = schedule(s, 1, s.due);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.stability).toBeLessThan(before);
  });
  it('retrievability falls as time passes and is 0 for new items', () => {
    const s = schedule(newItemState('vocab:a', 'recall', T0), 3, T0);
    expect(retrievability(s, T0 + DAY)).toBeGreaterThan(retrievability(s, T0 + 30 * DAY));
    expect(retrievability(newItemState('x', 'recall', T0), T0)).toBe(0);
  });
  it('peeks and scaffolds reduce credit', () => {
    expect(effectiveRating(4, { peeks: 1 })).toBe(2);
    expect(effectiveRating(3, { peeks: 2 })).toBe(2);
    expect(effectiveRating(4, { scaffolds: 1 })).toBe(3);
    expect(effectiveRating(4, {})).toBe(4);
    expect(effectiveRating(1, { peeks: 1 })).toBe(1);
  });

  it('PROPERTY: a review never yields a due date in the past (any ratings, early/late reviews)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(rating, fc.integer({ min: 0, max: 400 * 24 * 60 })), { minLength: 1, maxLength: 25 }),
        (steps) => {
          let s = newItemState('vocab:a', 'recall', T0);
          let now = T0;
          for (const [r, gapMin] of steps) {
            now += gapMin * 60_000;
            s = schedule(s, r, now);
            expect(s.due).toBeGreaterThanOrEqual(now);
            expect(Number.isFinite(s.due) && Number.isFinite(s.stability) && Number.isFinite(s.difficulty)).toBe(true);
          }
        },
      ),
      { numRuns: 300 },
    );
  });
  it('PROPERTY: interval never exceeds the configured maximum', () => {
    fc.assert(
      fc.property(fc.array(fc.constant<Rating4>(4), { minLength: 1, maxLength: 30 }), (rs) => {
        let s = newItemState('v', 'recall', T0);
        let now = T0;
        for (const r of rs) {
          s = schedule(s, r, now, { desiredRetention: 0.9, maximumIntervalDays: 30 });
          expect(s.due - now).toBeLessThanOrEqual(30 * DAY);
          now = s.due;
        }
      }),
    );
  });
});
