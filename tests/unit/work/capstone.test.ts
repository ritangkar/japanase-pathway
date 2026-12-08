// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAPSTONE_IDS } from '../../../src/work/capstone';
import { destinations } from '../../../src/journey/ref';

type Turn = { id: string; next?: string; end?: boolean; choices?: { correct: boolean; next: string }[] };
const scenes = [1, 2, 3, 4, 5, 6].flatMap(
  (n) => JSON.parse(readFileSync(`content/packs/ch0${n}/pack.json`, 'utf8')).scenes,
) as { id: string; dialogues: { start: string; turns: Turn[] }[] }[];

describe('capstone', () => {
  it('uses twelve distinct real destinations spread across every chapter', () => {
    expect(new Set(CAPSTONE_IDS).size).toBe(12);
    const chapters = new Set(CAPSTONE_IDS.map((id) => destinations.find((d) => d.id === id)?.chapter));
    expect(chapters.has(undefined)).toBe(false);
    expect(chapters.size).toBe(6);
  });
  it('each conversation can be finished by following only the correct replies', () => {
    for (const id of CAPSTONE_IDS) {
      const d = scenes.find((s) => s.id === `sc:${id}`)?.dialogues[0];
      expect(d, id).toBeTruthy();
      const byId = new Map(d!.turns.map((t) => [t.id, t]));
      let cur = byId.get(d!.start);
      let steps = 0;
      let ended = false;
      while (cur && steps++ < 50) {
        const next: string | undefined = cur.choices ? cur.choices.find((c) => c.correct)?.next : cur.next;
        if (cur.end || !next) {
          ended = true;
          break;
        }
        cur = byId.get(next);
      }
      expect(ended, `${id} never ends`).toBe(true);
    }
  });
});
