// A small, correct content set used to prove the linter accepts good content and rejects broken variants.
import { readFileSync } from 'node:fs';
import { textHash } from '../../../scripts/lib/util.mjs';

const reference = JSON.parse(readFileSync('content/reference/curriculum.json', 'utf8'));
const trace = (n) => ({ stage: 'S0', chapter: 'CH01', destination: 'D101', scenarios: ['sc:D101'], exercises: n });
const words = [
  ['deguchi', '出口', 'でぐち', 'exit'],
  ['iriguchi', '入口', 'いりぐち', 'entrance'],
  ['annaijo', '案内所', 'あんないじょ', 'information desk'],
  ['otearai', 'お手洗い', 'おてあらい', 'restroom'],
];
// IPAdic mis-segments these two; the declared readings are the dictionary readings.
const overrides = {
  deguchi: { analyser: 'いでぐち', reason: 'IPAdic reads 出口 as いでぐち' },
  annaijo: { analyser: 'あんないしょ', reason: 'IPAdic gives the less common しょ; the word is あんないじょ' },
};
const vocab = words.map(([id, surface, reading, gloss]) => ({
  ...(overrides[id] ? { readingOverride: overrides[id] } : {}),
  id: `vocab:${id}`,
  schemaVersion: '1.0.0',
  surface,
  reading,
  pos: ['noun'],
  register: 'neutral',
  level: 'S0',
  category: 'place',
  glosses: [{ lang: 'en', text: gloss }],
  trace: trace([`ex:D101-${id}`]),
  review: { skills: ['recognise', 'recall'] },
  reviewStatus: 'unreviewed',
}));
const vocabEx = words.map(([id, surface], i) => ({
  id: `ex:D101-${id}`,
  type: 'sign-reading',
  skill: 'recognise',
  prompt: { text: `Which sign means "${words[i][3]}"?`, instruction: 'Choose the sign.' },
  options: words.map((w) => w[1]),
  answer: [i],
  distractorRule: 'same-category',
  targets: [`vocab:${id}`],
  feedback: { wrong: `Look again: ${surface} is read ${words[i][2]}.` },
  reviewStatus: 'unreviewed',
}));
const listenEx = {
  id: 'ex:D101-listen-1',
  type: 'audio-recognition',
  skill: 'listen',
  prompt: { tts: 'おてあらい', instruction: 'Listen and choose the word.' },
  options: ['お手洗い', '出口', '入口'],
  answer: [0],
  distractorRule: 'manual',
  distractorNote: 'Other places named in this scene.',
  targets: ['vocab:otearai'],
  feedback: { wrong: 'You heard おてあらい: the restroom.' },
  reviewStatus: 'unreviewed',
};
const particleEx = {
  id: 'ex:G5-01-1',
  type: 'cloze',
  skill: 'recall',
  prompt: { text: 'ここ＿出口です。', instruction: 'Choose the particle.' },
  options: ['は', 'を', 'に'],
  answer: [0],
  distractorRule: 'manual',
  distractorNote: 'を and に are the particles beginners most often substitute for the topic marker.',
  targets: ['grammar:G5-01'],
  feedback: { wrong: 'は marks the topic: ここは…です.' },
  reviewStatus: 'unreviewed',
};
const sentences = [
  {
    id: 'sent:G5-01-1',
    ja: 'ここは出口です。',
    reading: 'ここはでぐちです。',
    register: 'polite',
    en: 'This is the exit.',
    source: { licence: 'LIC-ORIGINAL' },
    reviewStatus: 'unreviewed',
  },
  {
    id: 'sent:G5-01-2',
    ja: 'お手洗いはあちらです。',
    reading: 'おてあらいはあちらです。',
    register: 'polite',
    en: 'The restroom is over there.',
    source: { licence: 'LIC-ORIGINAL' },
    reviewStatus: 'unreviewed',
  },
];
const grammar = [
  {
    id: 'grammar:G5-01',
    pattern: 'X は Y です',
    level: 'N5',
    register: 'polite',
    summary: 'Says what X is, politely.',
    notes: [{ lang: 'en', text: 'は marks the topic; です makes the sentence polite.' }],
    examples: ['sent:G5-01-1', 'sent:G5-01-2'],
    firstScene: 'D101',
    recycledIn: ['D102'],
    exercises: ['ex:G5-01-1'],
    trace: trace(['ex:G5-01-1']),
    reviewStatus: 'unreviewed',
  },
];
const scene = {
  id: 'sc:D101',
  destination: 'D101',
  title: 'Arrival hall and signs',
  objectives: [{ id: 'obj:D101-1', text: 'Ask where the restroom is' }],
  stages: ['explore', 'observe', 'listen', 'understand', 'interact', 'practise', 'retain', 'progress'],
  explore: { image: 'img:d101-arrivals', hotspots: [{ id: 'h1', vocab: 'vocab:deguchi', x: 20, y: 30 }] },
  observe: ['vocab:deguchi', 'vocab:iriguchi', 'vocab:annaijo', 'vocab:otearai'],
  dialogues: [
    {
      id: 'dlg:D101-1',
      start: 't1',
      turns: [
        {
          id: 't1',
          speaker: 'player',
          choices: [
            {
              id: 'c1',
              ja: 'すみません、お手洗いはどこですか。',
              reading: 'すみません、おてあらいはどこですか。',
              register: 'polite',
              correct: true,
              next: 't2',
              consequence: 'staff-helps',
            },
            {
              id: 'c2',
              ja: 'お手洗いはどこ？',
              reading: 'おてあらいはどこ？',
              register: 'casual',
              correct: false,
              next: 't1-retry',
              consequence: 'staff-surprised',
            },
          ],
        },
        {
          id: 't1-retry',
          speaker: 'staff',
          ja: 'すみません、もういちどおねがいします。',
          reading: 'すみません、もういちどおねがいします。',
          register: 'polite',
          next: 't1',
        },
        {
          id: 't2',
          speaker: 'staff',
          ja: 'あちらです。',
          reading: 'あちらです。',
          register: 'polite',
          audio: 'aud:D101-1-t2',
          next: 't3',
        },
        {
          id: 't3',
          speaker: 'player',
          choices: [
            {
              id: 'c1',
              ja: 'ありがとうございます。',
              reading: 'ありがとうございます。',
              register: 'polite',
              correct: true,
              next: 't4',
              consequence: 'smile',
            },
            {
              id: 'c2',
              ja: 'さようなら。',
              reading: 'さようなら。',
              register: 'neutral',
              correct: false,
              next: 't3-retry',
              consequence: 'staff-confused',
            },
          ],
        },
        {
          id: 't3-retry',
          speaker: 'staff',
          ja: 'あの、あちらですよ。',
          reading: 'あの、あちらですよ。',
          register: 'polite',
          next: 't3',
        },
        {
          id: 't4',
          speaker: 'staff',
          ja: 'どういたしまして。',
          reading: 'どういたしまして。',
          register: 'polite',
          end: true,
        },
      ],
    },
  ],
  practise: [...vocabEx.map((e) => e.id), 'ex:G5-01-1', 'ex:D101-listen-1'],
  retain: ['vocab:deguchi', 'grammar:G5-01'],
  mastery: {
    requiredItems: ['vocab:deguchi', 'vocab:otearai', 'grammar:G5-01'],
    minLearnedPct: 80,
    minSuccessfulReviews: 2,
    maxCriticalErrors: 2,
  },
  reviewStatus: 'unreviewed',
};
export function validContent() {
  return structuredClone({
    root: 'fixture',
    vocab,
    kanji: [],
    grammar,
    sentences,
    packs: [
      {
        dir: 'ch01',
        packId: 'ch01-narita',
        schemaVersion: '1.0.0',
        version: '1.0.0',
        title: 'Chapter 1',
        destinations: ['D101'],
        scenes: [scene],
        exercises: [...vocabEx, particleEx, listenEx],
      },
    ],
    audio: {
      schemaVersion: '1.0.0',
      clips: [
        {
          id: 'aud:D101-1-t2',
          textHash: textHash('あちらです。'),
          file: 'audio/D101-1-t2.opus',
          speaker: 'voice-a',
          source: 'fixture',
          licence: 'LIC-ORIGINAL',
        },
      ],
    },
    images: {
      schemaVersion: '1.0.0',
      images: [
        {
          id: 'img:d101-arrivals',
          file: 'images/d101-arrivals.svg',
          alt: 'An arrivals hall with exit and information signs',
          source: 'original',
          licence: 'LIC-ORIGINAL',
        },
      ],
    },
    remap: { schemaVersion: '1.0.0', remap: {} },
    registry: { schemaVersion: '1.0.0', ids: [] },
    reference,
  });
}
