// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exerciseQuestion } from '../../../src/quiz/exercise';
import type { PackData } from '../../../src/content/types';

const packs: PackData[] = readdirSync('content/packs').map((d) =>
  JSON.parse(readFileSync(`content/packs/${d}/pack.json`, 'utf8')),
);

describe('authored content is runnable by the app', () => {
  it('has at least one pack', () => expect(packs.length).toBeGreaterThan(0));
  for (const p of packs)
    for (const s of p.scenes)
      it(`${s.id}: every practice exercise becomes a question, and the correct option survives shuffling`, () => {
        for (const id of s.practise) {
          const e = p.exercises.find((x) => x.id === id);
          expect(e, id).toBeDefined();
          const q = exerciseQuestion(e!);
          expect(q, id).not.toBeNull();
          if (q?.kind === 'choice') {
            const right = q.options.find((o) => o.id === q.answerId);
            expect(right?.label).toBe(e!.options![Number(e!.answer[0])]);
          }
        }
      });
});
