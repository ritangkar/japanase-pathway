import { describe, expect, it } from 'vitest';
import { buildExam, levelMatches, SECTIONS } from '../../../src/quiz/mockExam';
import type { Exercise, Level } from '../../../src/content/types';

const ex = (id: string, type: string, level: Level, n = 3): Exercise & { level: Level } => ({
  id,
  type,
  skill: 'recognise',
  prompt: { text: id },
  options: ['a', 'b', 'c'].slice(0, n),
  answer: [0],
  targets: [`vocab:${id}`],
  feedback: { wrong: 'x' },
  level,
});

describe('exam-style mock', () => {
  const pool = [
    ...Array.from({ length: 30 }, (_, i) => ex(`v${i}`, 'sign-reading', i % 2 ? 'N5' : 'S0')),
    ...Array.from({ length: 20 }, (_, i) => ex(`g${i}`, 'cloze', 'N5')),
    ...Array.from({ length: 12 }, (_, i) => ex(`l${i}`, 'audio-recognition', 'N5')),
    ...Array.from({ length: 40 }, (_, i) => ex(`o${i}`, 'sign-reading', 'N4')),
  ];
  const levelOf = (e: Exercise) => (e as Exercise & { level: Level }).level;
  it('builds the three sections at the asked level, within the wanted size', () => {
    const b = buildExam('N5', pool, levelOf);
    expect(b.map((s) => s.id)).toEqual(['vocab', 'grammar', 'listening']);
    expect(b[0]!.questions.length).toBe(20);
    expect(b[1]!.questions.length).toBe(15);
    expect(b[2]!.questions.length).toBe(10);
    for (const s of b)
      expect(s.seconds).toBe(s.questions.length * SECTIONS.find((x) => x.id === s.id)!.secondsPerQuestion);
  });
  it('keeps other levels out, and counts the pre-level start with N5', () => {
    expect(levelMatches('S0', 'N5')).toBe(true);
    expect(levelMatches('S0', 'N4')).toBe(false);
    const b = buildExam('N4', pool, levelOf);
    expect(b[0]!.questions.length).toBe(20);
    expect(b[1]!.questions.length).toBe(0);
  });
  it('never puts the right answer in a fixed position for every question', () => {
    const b = buildExam('N5', pool, levelOf)[0]!.questions;
    const idx = new Set(b.map((q) => (q.kind === 'choice' ? q.options.findIndex((o) => o.id === q.answerId) : -1)));
    expect(idx.size).toBeGreaterThan(1);
  });
});
