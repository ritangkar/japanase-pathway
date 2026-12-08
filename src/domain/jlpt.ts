/** JLPT progress arithmetic. Pure: depends only on its arguments. Nothing here predicts a test result. */

export const parseRange = (s: string): [number, number] => {
  const [a, b] = s.split('-').map(Number);
  return [a ?? 0, b ?? a ?? 0];
};

const DAY = 86_400_000;
const dateMs = (d: string) => Date.parse(`${d}T00:00:00Z`);

/** Average active hours per calendar day over the last `windowDays` days (today included). */
export function paceHoursPerDay(sessions: { date: string; minutesActive: number }[], today: string, windowDays = 14) {
  const from = dateMs(today) - (windowDays - 1) * DAY;
  const inWindow = sessions.filter((s) => dateMs(s.date) >= from && dateMs(s.date) <= dateMs(today));
  const minutes = inWindow.reduce((n, s) => n + s.minutesActive, 0);
  return { hoursPerDay: minutes / 60 / windowDays, activeDays: inWindow.filter((s) => s.minutesActive > 0).length };
}

export interface Projection {
  /** Hours still needed to reach the low and high ends of the third-party range (never negative). */
  remaining: [number, number];
  /** Calendar dates (YYYY-MM-DD) at the learner's current pace, or null when there is not enough data. */
  dates: [string, string] | null;
}

/** Straight-line extrapolation of the learner's own pace. It is not a prediction of readiness. */
export function project(
  loggedHours: number,
  range: [number, number],
  pace: { hoursPerDay: number; activeDays: number },
  today: string,
  minActiveDays = 5,
): Projection {
  const remaining: [number, number] = [Math.max(0, range[0] - loggedHours), Math.max(0, range[1] - loggedHours)];
  if (pace.activeDays < minActiveDays || pace.hoursPerDay <= 0) return { remaining, dates: null };
  const at = (h: number) => new Date(dateMs(today) + Math.ceil(h / pace.hoursPerDay) * DAY).toISOString().slice(0, 10);
  return { remaining, dates: [at(remaining[0]), at(remaining[1])] };
}

export type GoalStatus = 'no-goal' | 'no-data' | 'reachable' | 'stretch' | 'unlikely' | 'passed';
/**
 * Compares a goal month (YYYY-MM, treated as its last day) with the learner's pace. "reachable" means the pace would
 * cover even the high end of the range; "stretch" the low end only; otherwise "unlikely". Hours are in-app hours, which
 * undercount real study, so the wording to the learner must say that.
 */
export function goalStatus(goal: string | null | undefined, projection: Projection, today: string): GoalStatus {
  if (!goal) return 'no-goal';
  const [y, m] = goal.split('-').map(Number);
  if (!y || !m) return 'no-goal';
  const end = Date.UTC(y, m, 0);
  if (end < dateMs(today)) return 'passed';
  if (!projection.dates) return 'no-data';
  const endIso = new Date(end).toISOString().slice(0, 10);
  if (projection.dates[1] <= endIso) return 'reachable';
  if (projection.dates[0] <= endIso) return 'stretch';
  return 'unlikely';
}
