import type { ItemStateRecord, ReviewRecord, Skill } from '../data/schema';
import { isSuccess } from './srs';

export interface MasteryParams {
  /** FSRS stability (days) an item/skill must reach to count as learned. */
  minStabilityDays: number;
  /** Successful reviews required, on separate calendar days (REQ-GAM-001 / M-DEFAULT). */
  minSuccessDays: number;
  /** Stability (days) at which the score saturates. */
  targetStabilityDays: number;
}
export const DEFAULT_MASTERY: MasteryParams = { minStabilityDays: 2, minSuccessDays: 2, targetStabilityDays: 21 };

export interface ItemEvidence {
  itemId: string;
  requiredSkills: Skill[];
  states: ItemStateRecord[];
  reviews: ReviewRecord[];
}

/** Calendar day key in a fixed offset (minutes east of UTC), so "separate days" is the learner's local days. */
export function dayKey(ts: number, tzOffsetMin = 0): string {
  return new Date(ts + tzOffsetMin * 60_000).toISOString().slice(0, 10);
}

export function successDays(reviews: ReviewRecord[], tzOffsetMin = 0): number {
  return new Set(reviews.filter((r) => isSuccess(r.rating)).map((r) => dayKey(r.ts, tzOffsetMin))).size;
}

/**
 * Item mastery depends only on review history and scheduler state, never on the current time, so it cannot fall
 * just because days pass. It can fall after a lapse (a failed review lowers stability).
 */
export function itemScore(ev: ItemEvidence, p: MasteryParams = DEFAULT_MASTERY, tz = 0): number {
  if (ev.requiredSkills.length === 0) return 0;
  const stab =
    ev.requiredSkills.reduce((sum, sk) => {
      const st = ev.states.find((s) => s.skill === sk);
      return sum + Math.min(1, (st?.stability ?? 0) / p.targetStabilityDays);
    }, 0) / ev.requiredSkills.length;
  const days = Math.min(1, successDays(ev.reviews, tz) / p.minSuccessDays);
  return Math.round((0.7 * stab + 0.3 * days) * 1000) / 1000;
}

export function isItemLearned(ev: ItemEvidence, p: MasteryParams = DEFAULT_MASTERY, tz = 0): boolean {
  if (ev.requiredSkills.length === 0) return false;
  if (successDays(ev.reviews, tz) < p.minSuccessDays) return false;
  return ev.requiredSkills.every((sk) => {
    const st = ev.states.find((s) => s.skill === sk);
    return !!st && st.state !== 'new' && st.stability >= p.minStabilityDays;
  });
}

export interface DestinationRule {
  minLearnedPct: number;
  maxCriticalErrors: number;
  listeningTask: boolean;
  readingTask: boolean;
}
export interface DestinationEvidence {
  requiredItems: { id: string; learned: boolean }[];
  sceneCompleted: boolean;
  criticalErrors: number;
  listeningPassed: boolean;
  readingPassed: boolean;
}
export interface MasteryVerdict {
  mastered: boolean;
  learnedPct: number;
  failing: string[];
}

/** M-DEFAULT: >= minLearnedPct of required items learned, scene completed, <= maxCriticalErrors, listening and reading tasks passed. */
export function evaluateDestination(e: DestinationEvidence, r: DestinationRule): MasteryVerdict {
  const total = e.requiredItems.length;
  const learned = e.requiredItems.filter((i) => i.learned).length;
  const learnedPct = total === 0 ? 0 : (learned / total) * 100;
  const failing: string[] = [];
  if (total === 0) failing.push('no required items defined');
  if (learnedPct < r.minLearnedPct) failing.push(`learned ${learnedPct.toFixed(0)}% < ${r.minLearnedPct}%`);
  if (!e.sceneCompleted) failing.push('scene not completed');
  if (e.criticalErrors > r.maxCriticalErrors)
    failing.push(`${e.criticalErrors} critical errors > ${r.maxCriticalErrors}`);
  if (r.listeningTask && !e.listeningPassed) failing.push('listening task not passed');
  if (r.readingTask && !e.readingPassed) failing.push('reading task not passed');
  return { mastered: failing.length === 0, learnedPct, failing };
}
