// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS
import { extractJmdict } from '../../../scripts/import-jmdict.mjs';
// @ts-expect-error plain JS
import { extractKanjidic } from '../../../scripts/import-kanjidic.mjs';
// @ts-expect-error plain JS
import { kvgName } from '../../../scripts/build-kanji-strokes.mjs';
// @ts-expect-error plain JS
import { computeCoverage } from '../../../scripts/lib/coverage.mjs';
// @ts-expect-error plain JS
import { validContent } from '../../fixtures/content/valid.mjs';

describe('importers', () => {
  const dict = {
    words: [
      {
        id: 1,
        kanji: [{ text: '水', common: true }],
        kana: [{ text: 'みず', common: true }],
        sense: [{ partOfSpeech: ['n'], gloss: [{ lang: 'eng', text: 'water' }] }],
      },
      {
        id: 2,
        kanji: [{ text: '橋' }],
        kana: [{ text: 'はし' }],
        sense: [{ partOfSpeech: ['n'], gloss: [{ lang: 'eng', text: 'bridge' }] }],
      },
      {
        id: 3,
        kanji: [{ text: '箸' }],
        kana: [{ text: 'はし' }],
        sense: [{ partOfSpeech: ['n'], gloss: [{ lang: 'eng', text: 'chopsticks' }] }],
      },
    ],
  };
  it('extracts a whitelisted JMdict subset and reports ambiguity', () => {
    const r = extractJmdict(dict, [{ id: 'vocab:mizu', surface: '水' }]);
    expect(r.out[0]).toMatchObject({ jmdictSeq: '1', reading: 'みず', glosses: ['water'], licence: 'LIC-JMDICT' });
    expect(extractJmdict(dict, [{ id: 'vocab:hashi', surface: 'はし' }]).problems[0]).toMatch(/2 entries/);
    expect(extractJmdict(dict, [{ id: 'vocab:hashi', surface: 'はし', seq: 3 }]).out[0].surface).toBe('はし');
    expect(extractJmdict(dict, [{ id: 'x', surface: '龍' }]).problems[0]).toMatch(/not found/);
  });
  it('extracts KANJIDIC2 fields without SKIP/Four Corner/Pinyin or the old JLPT tag', () => {
    const kd = {
      characters: [
        {
          literal: '水',
          codepoints: [],
          misc: { grade: 1, jlptLevel: 4, strokeCounts: [4] },
          queryCodes: [
            { type: 'skip', value: '3-1-3' },
            { type: 'four_corner', value: '1223.0' },
          ],
          readingMeaning: {
            groups: [
              {
                readings: [
                  { type: 'ja_on', value: 'スイ' },
                  { type: 'ja_kun', value: 'みず' },
                  { type: 'pinyin', value: 'shui3' },
                ],
                meanings: [{ lang: 'en', value: 'water' }],
              },
            ],
          },
        },
      ],
    };
    const { out } = extractKanjidic(kd, ['水']);
    expect(out[0]).toEqual({
      character: '水',
      on: ['スイ'],
      kun: ['みず'],
      meanings: ['water'],
      strokeCount: 4,
      grade: 1,
      licence: 'LIC-KANJIDIC2',
    });
    expect(JSON.stringify(out)).not.toMatch(/skip|four|pinyin|jlpt/i);
  });
  it('names KanjiVG files by 5-digit hex code point', () => expect(kvgName('水')).toBe('06c34'));
});

describe('coverage', () => {
  it('counts only authored content and lists what is missing', () => {
    const cov = computeCoverage(validContent(), '1.0.0');
    expect(
      cov.destinations.filter((d: { status: string }) => d.status === 'authored').map((d: { id: string }) => d.id),
    ).toEqual(['D101']);
    const n5 = cov.levels.find((l: { level: string }) => l.level === 'N5');
    expect(n5.grammar).toMatchObject({ target: 30, authored: 1 });
    expect(n5.grammar.missing).not.toContain('G5-01');
    expect(n5.grammar.missing).toHaveLength(29);
    expect(n5.complete).toBe(false);
    expect(cov.chapters[0]).toMatchObject({ id: 'CH01', authored: 1, complete: false });
    expect(cov.review).toEqual({ reviewed: 0, unreviewed: cov.review.unreviewed });
  });
});
