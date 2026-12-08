import type { ReviewRecord } from '../data/schema';

/** adaptiveDifficulty from the spec: scaffoldAfterMisses 3, removeScaffoldAfterFirstTryCorrect 5. */
export const ADAPTIVE = { scaffoldAfterMisses: 3, removeAfterCorrect: 5, remedialWithinSessions: 2 } as const;

/**
 * Whether an item should currently be shown with scaffolding (hints, fewer options, audio support). `history` is the
 * item's reviews oldest to newest. Scaffolding turns on after 3 consecutive misses and off after 5 consecutive
 * first-try-correct answers (rating >= 3 with no scaffold or peek).
 */
export function needsScaffold(history: Pick<ReviewRecord, 'rating' | 'scaffolds' | 'peeks'>[]): boolean {
  let on = false;
  let misses = 0;
  let clean = 0;
  for (const r of history) {
    if (r.rating <= 1) {
      misses++;
      clean = 0;
      if (misses >= ADAPTIVE.scaffoldAfterMisses) on = true;
    } else {
      misses = 0;
      if (r.rating >= 3 && r.scaffolds === 0 && r.peeks === 0) {
        clean++;
        if (clean >= ADAPTIVE.removeAfterCorrect) on = false;
      } else clean = 0;
    }
  }
  return on;
}

export interface WeakItem {
  itemId: string;
  weakness: number;
}

/** Weakness: recent misses weigh most, lapses and peeks add. Items never missed score 0. */
export function weaknessScore(history: Pick<ReviewRecord, 'rating' | 'peeks'>[], lapses = 0): number {
  const recent = history.slice(-8);
  const misses = recent.filter((r) => r.rating <= 1).length;
  const peeks = recent.filter((r) => r.peeks > 0).length;
  return misses * 2 + peeks + Math.min(lapses, 5) * 0.5;
}

/** Items that should appear in a remedial mini-scene: weakest first, only above a threshold. */
export function remedialItems(items: WeakItem[], limit = 6, threshold = 3): string[] {
  return items
    .filter((i) => i.weakness >= threshold)
    .sort((a, b) => b.weakness - a.weakness || a.itemId.localeCompare(b.itemId))
    .slice(0, limit)
    .map((i) => i.itemId);
}

/** A flagged weakness must be revisited within `remedialWithinSessions` sessions after it was flagged. */
export function remedialDue(flaggedAtSession: number, currentSession: number): boolean {
  return currentSession - flaggedAtSession >= 1 && currentSession - flaggedAtSession <= ADAPTIVE.remedialWithinSessions;
}

/** Forgotten items (review failed after being learned) are re-introduced as new-style exposure. */
export function reintroduce(state: { state: string; lapses: number }, lastRating: number): boolean {
  return state.state === 'relearning' || (lastRating <= 1 && state.lapses >= 2);
}
