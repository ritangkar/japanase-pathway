import { describe, expect, it } from 'vitest';
import { ROWS, allKana, distractors, forScript, kanaItemId, toHiragana, toKatakana } from '../../../src/kana/data';
import { moras, romajiToHiragana, romajiToKatakana } from '../../../src/kana/romaji';
import { MORA_PAIRS } from '../../../src/kana/moraWords';

describe('kana data', () => {
  it('has the 46 basic kana, 25 voiced and 33 combination kana', () => {
    const count = (s: string) => ROWS.filter((r) => r.set === s).reduce((n, r) => n + r.chars.length, 0);
    expect(count('A') + count('B')).toBe(46);
    expect(count('C')).toBe(25);
    expect(count('D')).toBe(33 - 0);
    expect(ROWS.filter((r) => r.set === 'A').map((r) => r.chars[0]!.hira)).toEqual(['あ', 'か', 'さ', 'た', 'な']);
  });
  it('has unique kana and converts scripts', () => {
    const all = allKana().map((k) => k.hira);
    expect(new Set(all).size).toBe(all.length);
    expect(toKatakana('かんじ')).toBe('カンジ');
    expect(toHiragana('カタカナ')).toBe('かたかな');
    expect(forScript('しゃ', 'katakana')).toBe('シャ');
    expect(kanaItemId('あ', 'katakana')).toBe('kana:ア');
  });
  it('offers confusable distractors first and never the answer', () => {
    const pool = allKana().map((k) => k.hira);
    expect(distractors('ぬ', 'hiragana', 3, pool)[0]).toBe('め');
    expect(
      distractors(
        'シ',
        'katakana',
        2,
        pool.map((x) => x),
      ).includes('し'),
    ).toBe(false);
    for (const k of pool) expect(distractors(k, 'hiragana', 3, pool)).not.toContain(k);
    expect(distractors('あ', 'hiragana', 3, ['あ', 'い', 'う', 'え']).length).toBe(3);
  });
});

describe('romaji input', () => {
  it.each([
    ['konnichiha', 'こんにちは'],
    ['nihongo', 'にほんご'],
    ['kitte', 'きって'],
    ['gakkou', 'がっこう'],
    ['shinbun', 'しんぶん'],
    ['kyou', 'きょう'],
    ['tsukue', 'つくえ'],
    ['sensei', 'せんせい'],
    ["kin'en", 'きんえん'],
    ['onna', 'おんな'],
    ['annai', 'あんない'],
    ['sannin', 'さんにん'],
    ['juu', 'じゅう'],
    ['o-', 'おー'],
    ['si', 'し'],
    ['chotto', 'ちょっと'],
  ])('%s -> %s', (r, k) => expect(romajiToHiragana(r)).toBe(k));
  it('keeps an incomplete tail and handles trailing n', () => {
    expect(romajiToHiragana('ka')).toBe('か');
    expect(romajiToHiragana('kas')).toBe('かs');
    expect(romajiToHiragana('kan')).toBe('かん');
    expect(romajiToHiragana('kann')).toBe('かん');
  });
  it('converts to katakana', () => expect(romajiToKatakana('kohi-')).toBe('コヒー'));
});

describe('moras', () => {
  it('splits correctly', () => {
    expect(moras('きょうと')).toEqual(['きょ', 'う', 'と']);
    expect(moras('がっこう')).toEqual(['が', 'っ', 'こ', 'う']);
    expect(moras('ビール')).toEqual(['ビ', 'ー', 'ル']);
    expect(moras('おばあさん')).toHaveLength(5);
    expect(moras('しんぶん')).toHaveLength(4);
  });
  it('every minimal pair differs in mora count by exactly one', () => {
    for (const p of MORA_PAIRS) expect(moras(p.long.kana).length - moras(p.short.kana).length).toBe(1);
  });
});
