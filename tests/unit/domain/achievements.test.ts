import { describe, expect, it } from 'vitest';
import { newlyEarned, type Evidence } from '../../../src/domain/achievements';

const zero: Evidence = {
  hiraganaLearned: 0,
  katakanaLearned: 0,
  itemsLearned: 0,
  scenesCompleted: 0,
  destinationsMastered: 0,
  gatesPassed: 0,
  bestStreak: 0,
  activeDays: 0,
};
describe('achievements', () => {
  it('awards nothing without evidence', () => expect(newlyEarned(zero, new Set())).toEqual([]));
  it('awards by thresholds and never twice', () => {
    const e = { ...zero, hiraganaLearned: 46, scenesCompleted: 1 };
    expect(
      newlyEarned(e, new Set())
        .map((a) => a.id)
        .sort(),
    ).toEqual(['first-scene', 'hiragana']);
    expect(newlyEarned(e, new Set(['hiragana'])).map((a) => a.id)).toEqual(['first-scene']);
  });
  it('a streak of six is not a week', () => {
    expect(newlyEarned({ ...zero, bestStreak: 6 }, new Set())).toEqual([]);
    expect(newlyEarned({ ...zero, bestStreak: 7 }, new Set()).map((a) => a.id)).toEqual(['streak-7']);
  });
});
