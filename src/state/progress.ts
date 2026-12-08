import { signal } from '@preact/signals';
import { db } from './app';
import { dueCount, refreshProgress, type SceneConfig } from '../domain/engine';
import type { DestState } from '../domain/unlock';
import { chapters, destinations, modules } from '../journey/ref';
import { sceneFor, packForDestination, lookup } from '../content/store';
import { computeStreak } from '../domain/streak';
import { today } from './activity';
import { newlyEarned, type Evidence } from '../domain/achievements';
import type { AchievementRecord, JournalRecord, MasteryRecord, ProgressRecord } from '../data/schema';
import { destById } from '../journey/ref';

/** A day counts toward the streak with at least this many active minutes. */
export const MIN_ACTIVE_MINUTES = 10;
export const earned = signal<AchievementRecord[]>([]);
export const states = signal<Record<string, DestState>>({});
export const due = signal(0);
export const streak = signal({ current: 0, longest: 0, freezes: 0 });

/** Mastery configuration comes only from authored scenes; a destination without content can never be mastered. */
function sceneConfig(destId: string): SceneConfig | undefined {
  const sc = sceneFor(destId);
  const pack = packForDestination(destId);
  if (!sc || !pack) return undefined;
  const { vocab } = lookup();
  const requiredItems = sc.mastery.requiredItems.map((id) => {
    const skills = vocab.get(id)?.review.skills ?? ['recognise'];
    return { id, skills };
  });
  return {
    requiredItems,
    rule: {
      minLearnedPct: sc.mastery.minLearnedPct,
      maxCriticalErrors: sc.mastery.maxCriticalErrors,
      listeningTask: true,
      readingTask: true,
    },
  };
}

export async function refreshAll(): Promise<void> {
  const d = db();
  states.value = await refreshProgress(d, { destinations: [...destinations, ...modules], chapters, sceneConfig });
  due.value = await dueCount(d, Date.now());
  const sessions = (await d.getAll('sessions')) as { date: string; minutesActive: number }[];
  const s = computeStreak(
    sessions.filter((x) => x.minutesActive >= MIN_ACTIVE_MINUTES).map((x) => x.date),
    today(),
  );
  streak.value = { current: s.current, longest: s.longest, freezes: s.freezesLeft };
  await awardAchievements(s.longest);
}

/** Records achievements and destination stamps that the stored evidence supports. Idempotent. */
async function awardAchievements(bestStreak: number): Promise<void> {
  const d = db();
  const mastery = (await d.getAll('mastery')) as MasteryRecord[];
  const learned = mastery.filter((m) => m.type === 'item' && m.state === 'learned');
  const progress = (await d.getAll('progress')) as ProgressRecord[];
  const sessions = (await d.getAll('sessions')) as { minutesActive: number }[];
  const kana = (script: 'hiragana' | 'katakana') =>
    learned.filter(
      (m) => m.id.startsWith('item:kana:') && (/[ァ-ヶ]/.test(m.id) ? script === 'katakana' : script === 'hiragana'),
    ).length;
  const ev: Evidence = {
    hiraganaLearned: kana('hiragana'),
    katakanaLearned: kana('katakana'),
    itemsLearned: learned.length,
    scenesCompleted: progress.filter((p) => p.evidence?.sceneCompleted).length,
    destinationsMastered: Object.entries(states.value).filter(([id, x]) => x === 'mastered' && id.startsWith('D'))
      .length,
    // a gate is passed exactly when the first destination of the following chapter has opened
    gatesPassed: chapters.filter((_c, i) => {
      const next = chapters[i + 1]?.destinations[0];
      return next !== undefined && states.value[next] !== undefined && states.value[next] !== 'locked';
    }).length,
    bestStreak,
    activeDays: sessions.filter((x) => x.minutesActive >= MIN_ACTIVE_MINUTES).length,
  };
  const have = new Set(((await d.getAll('achievements')) as AchievementRecord[]).map((a) => a.id));
  for (const a of newlyEarned(ev, have)) await d.put('achievements', { id: a.id, earnedAt: Date.now(), evidence: ev });
  // one stamp per mastered destination
  const stamped = new Set(
    ((await d.getAll('journal')) as JournalRecord[]).filter((j) => j.kind === 'stamp').map((j) => j.ref),
  );
  for (const [id, st] of Object.entries(states.value))
    if (st === 'mastered' && !stamped.has(id))
      await d.add('journal', { ts: Date.now(), kind: 'stamp', text: destById(id)?.title ?? id, ref: id });
  earned.value = (await d.getAll('achievements')) as AchievementRecord[];
}
