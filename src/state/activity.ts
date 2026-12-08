import { db } from './app';
import type { SessionRecord } from '../data';

const localDate = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const today = localDate;

/** Adds `minutes` of active time to today's session record (hours logged feed the JLPT progress screen). */
export async function logActiveMinutes(minutes: number, now = Date.now()): Promise<void> {
  const date = localDate(new Date(now));
  const tx = db().transaction('sessions', 'readwrite');
  const cur = (await tx.store.get(date)) as SessionRecord | undefined;
  await tx.store.put({
    id: date,
    date,
    start: cur?.start ?? now,
    end: now,
    minutesActive: (cur?.minutesActive ?? 0) + minutes,
    plan: cur?.plan ?? null,
    completed: cur?.completed ?? false,
  });
  await tx.done;
}

let timer: number | undefined;
/** Counts a minute only while the page is visible; one write per minute. */
export function startActivityTracking(): void {
  if (timer !== undefined) return;
  let lastTick = Date.now();
  timer = window.setInterval(() => {
    const now = Date.now();
    if (document.visibilityState === 'visible' && now - lastTick < 90_000) void logActiveMinutes(1, now);
    lastTick = now;
  }, 60_000);
}
