import type { Skill } from '../data/schema';
import { ROWS, allKana, distractors, forScript, kanaItemId, toHiragana, type Script } from '../kana/data';
import type { KanjiItem, VocabItem } from '../content/types';

export interface Option {
  id: string;
  label: string;
  /** true if the label is Japanese text (set lang="ja" and use the Japanese font). */
  ja?: boolean;
}
interface Base {
  itemId: string;
  skill: Skill;
  /** One-line explanation shown after an answer. */
  explain: string;
  prompt: { big?: string; text?: string; speak?: string; image?: string; instruction: string };
}
export type Question =
  | (Base & { kind: 'choice'; options: Option[]; answerId: string })
  | (Base & { kind: 'type'; accepted: string[]; hint?: string });

export type Rng = () => number;
export function shuffle<T>(xs: T[], rng: Rng = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export const KANA_SKILLS: Skill[] = ['recognise', 'listen', 'produce'];
const romajiOf = (hira: string) => allKana().find((k) => k.hira === hira)?.romaji ?? hira;

/** Question for one kana and one skill. `pool` = kana (hiragana forms) the learner may see as distractors. */
export function kanaQuestion(
  hira: string,
  script: Script,
  skill: Skill,
  pool: string[],
  rng: Rng = Math.random,
): Question {
  const glyph = forScript(hira, script);
  const romaji = romajiOf(hira);
  const itemId = kanaItemId(hira, script);
  const wrong = distractors(hira, script, 3, pool);
  if (skill === 'recognise') {
    const opts = shuffle([hira, ...wrong], rng).map((h) => ({ id: romajiOf(h), label: romajiOf(h) }));
    return {
      kind: 'choice',
      itemId,
      skill,
      prompt: { big: glyph, instruction: 'Which sound is this?' },
      options: dedupe(opts),
      answerId: romaji,
      explain: `${glyph} is “${romaji}”.`,
    };
  }
  if (skill === 'listen') {
    const opts = shuffle([hira, ...wrong], rng).map((h) => ({
      id: forScript(h, script),
      label: forScript(h, script),
      ja: true,
    }));
    return {
      kind: 'choice',
      itemId,
      skill,
      prompt: { speak: glyph, instruction: 'Listen, then choose the kana you heard.' },
      options: opts,
      answerId: glyph,
      explain: `You heard ${glyph} (“${romaji}”).`,
    };
  }
  return {
    kind: 'type',
    itemId,
    skill: 'produce',
    prompt: { text: romaji, instruction: `Type the ${script} for this sound.` },
    accepted: [glyph],
    hint: 'Type romaji; it turns into kana as you type.',
    explain: `“${romaji}” is ${glyph}.`,
  };
}
const dedupe = (o: Option[]) => o.filter((x, i) => o.findIndex((y) => y.id === x.id) === i);

/** A row's quiz: every kana in the row asked in all three skills, plus a few earlier kana for interleaving. */
export function rowQuiz(rowId: string, script: Script, learnedBefore: string[], rng: Rng = Math.random): Question[] {
  const row = ROWS.find((r) => r.id === rowId);
  if (!row) return [];
  const pool = [...new Set([...row.chars.map((c) => c.hira), ...learnedBefore])];
  const qs: Question[] = [];
  for (const sk of KANA_SKILLS)
    for (const c of row.chars)
      qs.push(kanaQuestion(c.hira, script, sk, pool.length >= 4 ? pool : allKana().map((k) => k.hira), rng));
  const old = shuffle(learnedBefore, rng).slice(0, 4);
  for (const h of old) qs.push(kanaQuestion(h, script, KANA_SKILLS[Math.floor(rng() * 3)] as Skill, pool, rng));
  return shuffle(qs, rng);
}

/** Parses a kana item id back to its hiragana form and script, or null. */
export function parseKanaId(id: string): { hira: string; script: Script } | null {
  if (!id.startsWith('kana:')) return null;
  const g = id.slice(5);
  const hira = toHiragana(g);
  const script: Script = g === hira ? 'hiragana' : 'katakana';
  return allKana().some((k) => k.hira === hira) ? { hira, script } : null;
}

/** Question for a vocabulary item. `others` = other known vocab for distractors (same category preferred). */
export function vocabQuestion(
  v: VocabItem,
  skill: Skill,
  others: VocabItem[],
  rng: Rng = Math.random,
  img?: string,
): Question | null {
  const gloss = v.glosses[0]?.text ?? '';
  const same = others.filter((o) => o.id !== v.id && o.category === v.category);
  const pool = shuffle([...same, ...others.filter((o) => o.id !== v.id && o.category !== v.category)], rng);
  const wrongs = pool.slice(0, 3);
  const prompt = (instruction: string, extra: Partial<Question['prompt']> = {}) => ({
    instruction,
    ...(img ? { image: img } : {}),
    ...extra,
  });
  if (skill === 'recognise' && wrongs.length >= 1) {
    const opts = shuffle([v, ...wrongs], rng).map((x) => ({ id: x.id, label: x.glosses[0]?.text ?? '' }));
    return {
      kind: 'choice',
      itemId: v.id,
      skill,
      prompt: prompt('What does this mean?', { big: v.surface }),
      options: opts,
      answerId: v.id,
      explain: `${v.surface} (${v.reading}) means “${gloss}”.`,
    };
  }
  if (skill === 'listen' && wrongs.length >= 1) {
    const opts = shuffle([v, ...wrongs], rng).map((x) => ({ id: x.id, label: x.surface, ja: true }));
    return {
      kind: 'choice',
      itemId: v.id,
      skill,
      prompt: { speak: v.surface, instruction: 'Listen, then choose the word you heard.' },
      options: opts,
      answerId: v.id,
      explain: `You heard ${v.surface} (${v.reading}): “${gloss}”.`,
    };
  }
  const target = skill === 'produce' && !/[一-鿿]/.test(v.surface) ? v.surface : v.reading;
  return {
    kind: 'type',
    itemId: v.id,
    skill,
    prompt: prompt(skill === 'produce' ? 'Type this word in kana.' : 'Type the reading in kana.', { text: gloss }),
    accepted: [...new Set([target, v.reading])],
    explain: `“${gloss}” is ${v.surface}${v.surface !== v.reading ? ` (${v.reading})` : ''}.`,
  };
}

/** Normalises typed input for comparison: katakana to hiragana, trims, drops long-vowel spelling variants nowhere. */
export const normTyped = (s: string) => toHiragana(s.normalize('NFKC').trim().replace(/\s+/g, ''));
export function isTypedCorrect(q: Extract<Question, { kind: 'type' }>, typed: string): boolean {
  const t = normTyped(typed);
  return q.accepted.some((a) => normTyped(a) === t || a === typed.trim());
}

/** Meaning question for a kanji, with distractors from other taught kanji. */
export function kanjiQuestion(
  k: KanjiItem,
  others: KanjiItem[],
  skill: Skill,
  rng: Rng = Math.random,
): Question | null {
  const meaning = k.meanings[0] ?? '';
  const wrongs = shuffle(
    others.filter((o) => o.id !== k.id && o.meanings[0] !== meaning),
    rng,
  ).slice(0, 3);
  const reading = [...k.readings.on, ...k.readings.kun].join('、');
  const explain = `${k.character} means “${k.meanings.join('; ')}”. Readings: ${reading}.`;
  if (skill === 'recognise' && wrongs.length >= 1) {
    const opts = shuffle([k, ...wrongs], rng).map((x) => ({ id: x.id, label: x.meanings[0] ?? '' }));
    return {
      kind: 'choice',
      itemId: k.id,
      skill,
      prompt: { big: k.character, instruction: 'What does this kanji mean?' },
      options: opts,
      answerId: k.id,
      explain,
    };
  }
  if (skill === 'recall' && wrongs.length >= 1) {
    const opts = shuffle([k, ...wrongs], rng).map((x) => ({ id: x.id, label: x.character, ja: true }));
    return {
      kind: 'choice',
      itemId: k.id,
      skill,
      prompt: { text: meaning, instruction: 'Which kanji means this?' },
      options: opts,
      answerId: k.id,
      explain,
    };
  }
  return null;
}
