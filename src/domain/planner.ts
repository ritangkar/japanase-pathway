export interface NewItemBudget {
  vocab: number;
  grammar: number;
  kanji: number;
}
/** Default per-session limits (methodology: 12 new words, 1 grammar point, 3 kanji). */
export const DEFAULT_NEW_BUDGET: NewItemBudget = { vocab: 12, grammar: 1, kanji: 3 };

export interface PlanInput {
  budgetMin: number;
  dueReviews: number;
  weakItemCount: number;
  /** Next kana row to learn, if the kana are not finished. */
  kanaRow?: { id: string; label: string; script: string };
  nextScene?: { id: string; estMinutes: number; newVocab: number; newGrammar: number };
  newKanjiAvailable: number;
  listeningAvailable: boolean;
  introducedToday: NewItemBudget;
  newBudget?: NewItemBudget;
  secondsPerReview?: number;
  /** Fraction of the time budget reviews may take before new content is protected. */
  maxReviewShare?: number;
}

export type SegmentKind = 'reviews' | 'remedial' | 'kana' | 'new-scene' | 'kanji' | 'listening' | 'free';
export interface Segment {
  kind: SegmentKind;
  minutes: number;
  count?: number;
  ref?: string;
  note?: string;
}
export interface Plan {
  segments: Segment[];
  totalMinutes: number;
  deferredReviews: number;
  newItems: NewItemBudget;
  notes: string[];
}

const left = (budget: number, used: number) => Math.max(0, budget - used);

/**
 * Daily plan: reviews first, then remedial work, then ONE new scene, kanji, listening and finally a free-exploration
 * slot that takes whatever time remains (at least 5 minutes or it is dropped). Pure: depends only on its input.
 * If the review backlog is larger than reviews can clear today, new content is skipped so the backlog shrinks first.
 */
export function planSession(i: PlanInput): Plan {
  const sec = i.secondsPerReview ?? 30;
  const share = i.maxReviewShare ?? 0.45;
  const budget = i.budgetMin;
  const nb = i.newBudget ?? DEFAULT_NEW_BUDGET;
  const segments: Segment[] = [];
  const notes: string[] = [];
  let used = 0;
  const push = (s: Segment) => {
    const minutes = Math.round(s.minutes);
    if (minutes <= 0) return;
    segments.push({ ...s, minutes });
    used += minutes;
  };

  const reviewCapacity = Math.floor((budget * share * 60) / sec);
  const reviewCount = Math.min(i.dueReviews, reviewCapacity);
  const deferredReviews = i.dueReviews - reviewCount;
  push({ kind: 'reviews', minutes: Math.ceil((reviewCount * sec) / 60), count: reviewCount });
  if (deferredReviews > 0) notes.push(`${deferredReviews} reviews carry over to tomorrow`);

  if (i.weakItemCount > 0 && left(budget, used) >= 10)
    push({ kind: 'remedial', minutes: Math.min(5, left(budget, used) - 5), count: Math.min(i.weakItemCount, 6) });

  const backlogBlocksNew = deferredReviews > reviewCapacity * 0.5;
  const newItems: NewItemBudget = { vocab: 0, grammar: 0, kanji: 0 };
  if (backlogBlocksNew) {
    if (i.nextScene) notes.push('New content waits until the review backlog is smaller');
  } else if (i.kanaRow && left(budget, used) >= 15) {
    push({ kind: 'kana', minutes: 15, ref: `${i.kanaRow.script}/${i.kanaRow.id}`, note: i.kanaRow.label });
    if (i.nextScene && left(budget, used) >= 15) planScene();
  } else if (i.nextScene && left(budget, used) >= 15) {
    planScene();
  }
  function planScene() {
    if (!i.nextScene) return;
    const room = Math.max(0, left(budget, used) - (i.newKanjiAvailable > 0 ? 8 : 0) - 5);
    const minutes = Math.min(i.nextScene.estMinutes, room);
    if (minutes >= 10) {
      newItems.vocab = Math.min(i.nextScene.newVocab, Math.max(0, nb.vocab - i.introducedToday.vocab));
      newItems.grammar = Math.min(i.nextScene.newGrammar, Math.max(0, nb.grammar - i.introducedToday.grammar));
      if (newItems.vocab < i.nextScene.newVocab)
        notes.push(
          `Scene has ${i.nextScene.newVocab} new words; ${newItems.vocab} introduced today (limit ${nb.vocab})`,
        );
      push({ kind: 'new-scene', minutes, ref: i.nextScene.id });
    }
  }
  if (!backlogBlocksNew && i.newKanjiAvailable > 0 && left(budget, used) >= 13) {
    newItems.kanji = Math.min(i.newKanjiAvailable, Math.max(0, nb.kanji - i.introducedToday.kanji));
    if (newItems.kanji > 0) push({ kind: 'kanji', minutes: 8, count: newItems.kanji });
  }
  if (i.listeningAvailable && left(budget, used) >= 12) push({ kind: 'listening', minutes: 8 });
  const free = left(budget, used);
  if (free >= 5)
    push({ kind: 'free', minutes: free, note: 'Revisit any unlocked place, or ask for nothing: it is yours.' });
  else if (segments.length > 0) {
    const last = segments[segments.length - 1]!;
    last.minutes += free;
    used += free;
  }
  return { segments, totalMinutes: used, deferredReviews, newItems, notes };
}

/** Takes at most `limit` new items from candidates, keeping order. */
export function takeNew<T>(candidates: T[], limit: number): T[] {
  return candidates.slice(0, Math.max(0, limit));
}

/**
 * Picks old items to interleave into a new scene: weakest first, then soonest due, never items introduced in this
 * scene. Interleaving keeps earlier material alive while new material is being learned.
 */
export function pickInterleaved(
  old: { itemId: string; weakness: number; due: number }[],
  n: number,
  exclude: ReadonlySet<string> = new Set(),
): string[] {
  return old
    .filter((o) => !exclude.has(o.itemId))
    .sort((a, b) => b.weakness - a.weakness || a.due - b.due || a.itemId.localeCompare(b.itemId))
    .slice(0, n)
    .map((o) => o.itemId);
}
