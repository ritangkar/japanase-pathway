import { Rating, State, createEmptyCard, fsrs, generatorParameters, type Card, type Grade } from 'ts-fsrs';
import type { ItemStateRecord, ReviewRecord, Skill } from '../data/schema';

/**
 * FSRS scheduler (ts-fsrs, MIT) behind a pure adapter: no Date.now(), no storage, no fuzz. Every function takes `now`
 * (epoch ms) explicitly so results are deterministic. Short-term (same-day) steps are disabled: the smallest interval
 * is one day, which also guarantees a review never produces a due date in the past.
 */
export interface SrsParams {
  desiredRetention: number;
  maximumIntervalDays: number;
}
export const DEFAULT_SRS: SrsParams = { desiredRetention: 0.9, maximumIntervalDays: 365 };

export type Rating4 = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
const DAY = 86_400_000;

const STATE_TO: Record<ItemStateRecord['state'], State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};
const STATE_FROM: Record<number, ItemStateRecord['state']> = { 0: 'new', 1: 'learning', 2: 'review', 3: 'relearning' };

const schedulers = new Map<string, ReturnType<typeof fsrs>>();
function scheduler(p: SrsParams) {
  const key = `${p.desiredRetention}|${p.maximumIntervalDays}`;
  let s = schedulers.get(key);
  if (!s) {
    s = fsrs(
      generatorParameters({
        request_retention: p.desiredRetention,
        maximum_interval: p.maximumIntervalDays,
        enable_fuzz: false,
        enable_short_term: false,
      }),
    );
    schedulers.set(key, s);
  }
  return s;
}

export function newItemState(itemId: string, skill: Skill, now: number): ItemStateRecord {
  return { itemId, skill, state: 'new', stability: 0, difficulty: 0, due: now, lastReview: null, reps: 0, lapses: 0 };
}

function toCard(s: ItemStateRecord, now: number): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.lastReview === null ? 0 : Math.max(0, Math.floor((now - s.lastReview) / DAY)),
    scheduled_days: s.lastReview === null ? 0 : Math.max(0, Math.round((s.due - s.lastReview) / DAY)),
    learning_steps: 0,
    reps: s.reps,
    lapses: s.lapses,
    state: STATE_TO[s.state],
    last_review: s.lastReview === null ? undefined : new Date(s.lastReview),
  } as Card;
}

/** Applies a rating at time `now`. Returns the new state; `due` is always >= now + 1 day for non-Again too. */
export function schedule(
  s: ItemStateRecord,
  rating: Rating4,
  now: number,
  params: SrsParams = DEFAULT_SRS,
): ItemStateRecord {
  const card = s.state === 'new' ? createEmptyCard(new Date(now)) : toCard(s, now);
  const next = scheduler(params).next(card, new Date(now), rating as unknown as Grade).card;
  // ts-fsrs can overshoot the maximum by a day for Easy; clamp both ends.
  const due = Math.min(Math.max(next.due.getTime(), now + DAY), now + params.maximumIntervalDays * DAY);
  return {
    itemId: s.itemId,
    skill: s.skill,
    state: STATE_FROM[next.state] ?? 'review',
    stability: next.stability,
    difficulty: next.difficulty,
    due,
    lastReview: now,
    reps: next.reps,
    lapses: next.lapses,
  };
}

/** Probability of recall at `now` (0..1) for display and ordering; 0 for items never reviewed. */
export function retrievability(s: ItemStateRecord, now: number, params: SrsParams = DEFAULT_SRS): number {
  if (s.lastReview === null || s.state === 'new') return 0;
  return scheduler(params).get_retrievability(toCard(s, now), new Date(now), false) as number;
}

/**
 * Scaffolds and peeks reduce credit: a peek caps the rating at Hard (not a success), scaffolds cap it at Good.
 */
export function effectiveRating(rating: Rating4, o: { scaffolds?: number; peeks?: number }): Rating4 {
  if ((o.peeks ?? 0) > 0) return Math.min(rating, 2) as Rating4;
  if ((o.scaffolds ?? 0) > 0) return Math.min(rating, 3) as Rating4;
  return rating;
}

export function makeReview(
  itemId: string,
  skill: Skill,
  now: number,
  rating: Rating4,
  o: { ms?: number; scaffolds?: number; peeks?: number } = {},
): ReviewRecord {
  return {
    itemId,
    skill,
    ts: now,
    rating: effectiveRating(rating, o),
    ms: o.ms ?? 0,
    scaffolds: o.scaffolds ?? 0,
    peeks: o.peeks ?? 0,
  };
}

export const isSuccess = (rating: number) => rating >= 3;
export { Rating };
