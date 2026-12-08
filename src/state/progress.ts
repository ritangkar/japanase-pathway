import { signal } from '@preact/signals';
import { db } from './app';
import { dueCount, refreshProgress, type SceneConfig } from '../domain/engine';
import type { DestState } from '../domain/unlock';
import { chapters, destinations } from '../journey/ref';
import { sceneFor, packForDestination, lookup } from '../content/store';
import { computeStreak } from '../domain/streak';
import { today } from './activity';

/** A day counts toward the streak with at least this many active minutes. */
export const MIN_ACTIVE_MINUTES = 10;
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
  states.value = await refreshProgress(d, { destinations, chapters, sceneConfig });
  due.value = await dueCount(d, Date.now());
  const sessions = (await d.getAll('sessions')) as { date: string; minutesActive: number }[];
  const s = computeStreak(
    sessions.filter((x) => x.minutesActive >= MIN_ACTIVE_MINUTES).map((x) => x.date),
    today(),
  );
  streak.value = { current: s.current, longest: s.longest, freezes: s.freezesLeft };
}
