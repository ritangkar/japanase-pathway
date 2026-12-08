import { describe, expect, it } from 'vitest';
import { exerciseQuestion } from '../../../src/quiz/exercise';
import type { Exercise } from '../../../src/content/types';
import { planSession } from '../../../src/domain/planner';

const base: Exercise = {
  id: 'ex:1',
  type: 'image-recognition',
  skill: 'recognise',
  prompt: { instruction: 'Pick one' },
  options: ['出口', '入口'],
  answer: [0],
  targets: ['vocab:exit'],
  feedback: { wrong: '出口 is the exit.' },
};

describe('exerciseQuestion', () => {
  it('maps option exercises to choice questions with the right answer id', () => {
    const q = exerciseQuestion(base);
    expect(q?.kind).toBe('choice');
    if (q?.kind === 'choice') {
      expect(q.answerId).toBe('0');
      expect(q.options.every((o) => o.ja)).toBe(true);
    }
  });
  it('rejects out-of-range answers and unscored types', () => {
    expect(exerciseQuestion({ ...base, answer: [5] })).toBeNull();
    expect(exerciseQuestion({ ...base, type: 'shadowing' })).toBeNull();
    expect(exerciseQuestion({ ...base, targets: [] })).toBeNull();
  });
  it('maps free-input exercises to typed questions with accepted answers', () => {
    const q = exerciseQuestion({
      ...base,
      type: 'typing',
      options: undefined,
      answer: ['でぐち'],
      acceptedAnswers: ['出口'],
    });
    expect(q?.kind === 'type' && q.accepted).toEqual(['でぐち', '出口']);
  });
});

describe('planner with kana', () => {
  it('schedules the next kana row when new content is allowed', () => {
    const p = planSession({
      budgetMin: 60,
      dueReviews: 0,
      weakItemCount: 0,
      kanaRow: { id: 'a', label: 'あ row', script: 'hiragana' },
      newKanjiAvailable: 0,
      listeningAvailable: false,
      introducedToday: { vocab: 0, grammar: 0, kanji: 0 },
    });
    expect(p.segments.some((s) => s.kind === 'kana' && s.ref === 'hiragana/a')).toBe(true);
  });
  it('protects a large review backlog from new kana', () => {
    const p = planSession({
      budgetMin: 60,
      dueReviews: 500,
      weakItemCount: 0,
      kanaRow: { id: 'a', label: 'あ row', script: 'hiragana' },
      newKanjiAvailable: 0,
      listeningAvailable: false,
      introducedToday: { vocab: 0, grammar: 0, kanji: 0 },
    });
    expect(p.segments.some((s) => s.kind === 'kana')).toBe(false);
  });
});
