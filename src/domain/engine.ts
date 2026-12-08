import type { Db } from '../data/db';
import { dueItems, recordReview } from '../data/repositories';
import type { ItemStateRecord, MasteryRecord, ProgressRecord, SceneEvidence, Skill } from '../data/schema';
import {
  DEFAULT_MASTERY,
  evaluateDestination,
  isItemLearned,
  itemScore,
  type DestinationRule,
  type ItemEvidence,
  type MasteryParams,
} from './mastery';
import { DEFAULT_SRS, makeReview, newItemState, schedule, type Rating4, type SrsParams } from './srs';
import { computeProgress, type DestState, type GateResult, type RefChapter, type RefDestination } from './unlock';

/** Glue between pure domain rules and the repositories. Every function takes `now` explicitly. */
export interface ReviewInput {
  itemId: string;
  skill: Skill;
  rating: Rating4;
  ms?: number;
  scaffolds?: number;
  peeks?: number;
}

export async function submitReview(
  db: Db,
  r: ReviewInput,
  now: number,
  params: SrsParams = DEFAULT_SRS,
  mastery: MasteryParams = DEFAULT_MASTERY,
  requiredSkills: Skill[] = [r.skill],
): Promise<ItemStateRecord> {
  const cur =
    ((await db.get('items', [r.itemId, r.skill])) as ItemStateRecord | undefined) ??
    newItemState(r.itemId, r.skill, now);
  const review = makeReview(r.itemId, r.skill, now, r.rating, r);
  const next = schedule(cur, review.rating, now, params);
  await recordReview(db, next, review); // items + reviews in one transaction
  await updateItemMastery(db, r.itemId, requiredSkills, mastery);
  return next;
}

export async function loadEvidence(db: Db, itemId: string, requiredSkills: Skill[]): Promise<ItemEvidence> {
  const states = (await db.getAllFromIndex('items', 'itemId', itemId)) as ItemStateRecord[];
  const reviews = await db.getAllFromIndex('reviews', 'itemId', itemId);
  return { itemId, requiredSkills, states, reviews };
}

export async function updateItemMastery(
  db: Db,
  itemId: string,
  requiredSkills: Skill[],
  p: MasteryParams = DEFAULT_MASTERY,
): Promise<MasteryRecord> {
  const ev = await loadEvidence(db, itemId, requiredSkills);
  const rec: MasteryRecord = {
    id: `item:${itemId}`,
    type: 'item',
    score: itemScore(ev, p),
    state: isItemLearned(ev, p) ? 'learned' : ev.states.length ? 'learning' : 'new',
  };
  await db.put('mastery', rec);
  return rec;
}

export async function dueCount(db: Db, now: number): Promise<number> {
  return (await dueItems(db, now)).length;
}

export async function recordSceneResult(
  db: Db,
  destinationId: string,
  evidence: SceneEvidence,
  scorePct: number,
): Promise<ProgressRecord> {
  const tx = db.transaction('progress', 'readwrite');
  const cur = (await tx.store.get(destinationId)) as ProgressRecord | undefined;
  const merged: SceneEvidence = {
    sceneCompleted: (cur?.evidence?.sceneCompleted ?? false) || evidence.sceneCompleted,
    criticalErrors: cur?.evidence
      ? Math.min(cur.evidence.criticalErrors, evidence.criticalErrors)
      : evidence.criticalErrors,
    listeningPassed: (cur?.evidence?.listeningPassed ?? false) || evidence.listeningPassed,
    readingPassed: (cur?.evidence?.readingPassed ?? false) || evidence.readingPassed,
  };
  const rec: ProgressRecord = {
    destinationId,
    state: cur?.state ?? 'unlocked',
    mastered: cur?.mastered ?? false,
    attempts: (cur?.attempts ?? 0) + 1,
    bestSceneScore: Math.max(cur?.bestSceneScore ?? 0, scorePct),
    evidence: merged,
    ...(cur?.gate ? { gate: cur.gate } : {}),
  };
  await tx.store.put(rec);
  await tx.done;
  return rec;
}

export async function recordGateResult(db: Db, gateId: string, result: GateResult): Promise<void> {
  const cur = (await db.get('progress', gateId)) as ProgressRecord | undefined;
  const best = cur?.gate && cur.gate.mixedPct >= result.mixedPct ? cur.gate : result;
  await db.put('progress', {
    destinationId: gateId,
    state: 'unlocked',
    mastered: false,
    attempts: (cur?.attempts ?? 0) + 1,
    bestSceneScore: best.mixedPct,
    gate: best,
  });
}

export interface SceneConfig {
  requiredItems: { id: string; skills: Skill[] }[];
  rule: DestinationRule;
}
export interface ProgressContext {
  destinations: RefDestination[];
  chapters: RefChapter[];
  /** Mastery configuration from authored content. Destinations without content cannot be mastered. */
  sceneConfig: (destinationId: string) => SceneConfig | undefined;
  mastery?: MasteryParams;
  tzOffsetMin?: number;
}

/** Recomputes mastery of every destination and unlock states, and persists them. Never unlocks without evidence. */
export async function refreshProgress(db: Db, ctx: ProgressContext): Promise<Record<string, DestState>> {
  const rows = new Map<string, ProgressRecord>(
    ((await db.getAll('progress')) as ProgressRecord[]).map((r) => [r.destinationId, r]),
  );
  const mastered = new Set<string>();
  const verdicts: Record<string, ReturnType<typeof evaluateDestination>> = {};
  for (const d of ctx.destinations) {
    const cfg = ctx.sceneConfig(d.id);
    const ev = rows.get(d.id)?.evidence;
    if (!cfg || !ev) continue;
    const items = [];
    for (const it of cfg.requiredItems) {
      const e = await loadEvidence(db, it.id, it.skills);
      items.push({ id: it.id, learned: isItemLearned(e, ctx.mastery ?? DEFAULT_MASTERY, ctx.tzOffsetMin ?? 0) });
    }
    const v = evaluateDestination({ requiredItems: items, ...ev }, cfg.rule);
    verdicts[d.id] = v;
    if (v.mastered) mastered.add(d.id);
  }
  const gateResults: Record<string, GateResult> = {};
  for (const ch of ctx.chapters) {
    const g = rows.get(ch.gate)?.gate;
    if (g) gateResults[ch.gate] = g;
  }
  const { states, gates } = computeProgress({
    destinations: ctx.destinations,
    chapters: ctx.chapters,
    mastered,
    gateResults,
  });
  const tx = db.transaction(['progress', 'mastery'], 'readwrite');
  for (const d of ctx.destinations) {
    const cur = rows.get(d.id);
    const st = states[d.id] as DestState;
    await tx
      .objectStore('progress')
      .put({ destinationId: d.id, attempts: 0, bestSceneScore: 0, ...cur, state: st, mastered: st === 'mastered' });
    await tx
      .objectStore('mastery')
      .put({ id: `dest:${d.id}`, type: 'dest', score: verdicts[d.id]?.learnedPct ?? 0, state: st });
  }
  for (const ch of ctx.chapters) {
    const cur = rows.get(ch.gate);
    await tx.objectStore('progress').put({
      destinationId: ch.gate,
      attempts: 0,
      bestSceneScore: 0,
      ...cur,
      state: gates[ch.gate] ? 'mastered' : 'unlocked',
      mastered: !!gates[ch.gate],
    });
  }
  await tx.done;
  return states;
}
