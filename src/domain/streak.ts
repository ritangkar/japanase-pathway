/**
 * Streaks with rest days and freezes. Gamification never gates content (REQ-GAM): streaks, XP and stamps are
 * display only. A day is "active" if the learner did at least the minimum minutes.
 */
export interface StreakOptions {
  /** 0 = Sunday ... 6 = Saturday. Rest days neither extend nor break the streak. */
  restWeekdays: number[];
  freezeEvery: number;
  maxFreezes: number;
}
export const DEFAULT_STREAK: StreakOptions = { restWeekdays: [], freezeEvery: 7, maxFreezes: 2 };

export interface StreakResult {
  current: number;
  longest: number;
  freezesLeft: number;
  /** Dates (YYYY-MM-DD) where a freeze was used. */
  freezeDays: string[];
}

const addDays = (d: string, n: number) =>
  new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const weekday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();

/** `activeDays`: YYYY-MM-DD strings the learner met the daily minimum. `today` is in the same calendar. */
export function computeStreak(activeDays: string[], today: string, o: StreakOptions = DEFAULT_STREAK): StreakResult {
  const active = new Set(activeDays);
  const sorted = [...active].sort();
  const res: StreakResult = { current: 0, longest: 0, freezesLeft: 0, freezeDays: [] };
  if (sorted.length === 0) return res;
  let streak = 0;
  let freezes = 0;
  for (let d = sorted[0]!; d <= today; d = addDays(d, 1)) {
    if (active.has(d)) {
      streak++;
      if (streak % o.freezeEvery === 0 && freezes < o.maxFreezes) freezes++;
      res.longest = Math.max(res.longest, streak);
    } else if (d === today) {
      // today is not over yet: it neither extends nor breaks the streak
    } else if (o.restWeekdays.includes(weekday(d))) {
      // rest day
    } else if (freezes > 0) {
      freezes--;
      res.freezeDays.push(d);
    } else streak = 0;
  }
  res.current = streak;
  res.freezesLeft = freezes;
  return res;
}

/** XP is cosmetic. Reviews 1 XP per success, scene completion 20, gate 50; never used for unlocking. */
export const XP = { reviewSuccess: 1, sceneComplete: 20, gatePassed: 50 } as const;
