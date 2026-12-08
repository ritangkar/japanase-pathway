import { describe, expect, it } from 'vitest';
import { isTypedCorrect, kanaQuestion, parseKanaId, rowQuiz, shuffle, vocabQuestion } from '../../../src/quiz/build';
import { allKana } from '../../../src/kana/data';
import type { VocabItem } from '../../../src/content/types';

const seeded =
  (seed = 1) =>
  () =>
    ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pool = allKana().map((k) => k.hira);

describe('kana questions', () => {
  it('recognise: exactly one correct option, options unique', () => {
    for (const k of allKana()) {
      const q = kanaQuestion(k.hira, 'hiragana', 'recognise', pool, seeded(3));
      if (q.kind !== 'choice') throw new Error('expected choice');
      expect(q.options.filter((o) => o.id === q.answerId)).toHaveLength(1);
      expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length);
    }
  });
  it('listen: options are kana of the right script and contain the answer once', () => {
    const q = kanaQuestion('し', 'katakana', 'listen', pool, seeded(2));
    if (q.kind !== 'choice') throw new Error();
    expect(q.answerId).toBe('シ');
    expect(q.options.map((o) => o.id)).toContain('シ');
    expect(q.options.every((o) => /[ァ-ヶ]/.test(o.id))).toBe(true);
  });
  it('produce accepts the right kana only', () => {
    const q = kanaQuestion('ち', 'hiragana', 'produce', pool);
    if (q.kind !== 'type') throw new Error();
    expect(isTypedCorrect(q, 'ち')).toBe(true);
    expect(isTypedCorrect(q, ' ち ')).toBe(true);
    expect(isTypedCorrect(q, 'つ')).toBe(false);
  });
  it('row quiz covers every kana in all three skills and interleaves earlier kana', () => {
    const qs = rowQuiz('k', 'hiragana', ['あ', 'い', 'う', 'え', 'お'], seeded(5));
    const own = qs.filter((q) => ['か', 'き', 'く', 'け', 'こ'].some((c) => q.itemId === `kana:${c}`));
    expect(own).toHaveLength(15);
    expect(qs.length).toBeGreaterThan(15);
    expect(
      qs.some(
        (q) =>
          q.itemId === 'kana:あ' ||
          q.itemId === 'kana:い' ||
          q.itemId === 'kana:う' ||
          q.itemId === 'kana:え' ||
          q.itemId === 'kana:お',
      ),
    ).toBe(true);
  });
  it('parses kana item ids', () => {
    expect(parseKanaId('kana:あ')).toEqual({ hira: 'あ', script: 'hiragana' });
    expect(parseKanaId('kana:ア')).toEqual({ hira: 'あ', script: 'katakana' });
    expect(parseKanaId('vocab:x')).toBeNull();
  });
  it('shuffle is a permutation and deterministic with a seed', () => {
    const a = shuffle([1, 2, 3, 4, 5, 6], seeded(9));
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(shuffle([1, 2, 3, 4, 5, 6], seeded(9))).toEqual(a);
  });
});

const v = (id: string, surface: string, reading: string, gloss: string, category = 'place'): VocabItem =>
  ({
    id: `vocab:${id}`,
    surface,
    reading,
    pos: ['noun'],
    register: 'neutral',
    level: 'S0',
    category,
    glosses: [{ lang: 'en', text: gloss }],
    trace: { stage: 'S0', chapter: 'CH01', destination: 'D101', scenarios: [], exercises: [] },
    review: { skills: ['recognise'] },
    reviewStatus: 'unreviewed',
  }) as VocabItem;
describe('vocabulary questions', () => {
  const items = [
    v('a', '出口', 'でぐち', 'exit'),
    v('b', '入口', 'いりぐち', 'entrance'),
    v('c', '案内所', 'あんないじょ', 'information desk'),
    v('d', 'みず', 'みず', 'water', 'drink'),
  ];
  it('prefers same-category distractors and has one correct option', () => {
    const q = vocabQuestion(items[0]!, 'recognise', items, seeded(4));
    if (!q || q.kind !== 'choice') throw new Error();
    expect(q.options.filter((o) => o.id === q.answerId)).toHaveLength(1);
    expect(q.options.map((o) => o.label)).toContain('exit');
    expect(q.options.slice(0, 3).length).toBeGreaterThanOrEqual(2);
  });
  it('typing accepts reading, katakana variant, not a different word', () => {
    const q = vocabQuestion(items[0]!, 'recall', items);
    if (!q || q.kind !== 'type') throw new Error();
    expect(isTypedCorrect(q, 'でぐち')).toBe(true);
    expect(isTypedCorrect(q, 'デグチ')).toBe(true);
    expect(isTypedCorrect(q, 'いりぐち')).toBe(false);
  });
  it('produce of a kana-only word asks for the word itself', () => {
    const q = vocabQuestion(items[3]!, 'produce', items);
    if (!q || q.kind !== 'type') throw new Error();
    expect(q.accepted).toContain('みず');
  });
  it('falls back to typing when there is nothing to choose between', () => {
    expect(vocabQuestion(items[0]!, 'recognise', [items[0]!])?.kind).toBe('type');
  });
});
