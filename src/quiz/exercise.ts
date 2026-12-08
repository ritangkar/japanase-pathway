import type { Exercise } from '../content/types';
import { shuffle, type Question } from './build';

/**
 * Exercise types the app scores. Shadowing and speaking are recorded practice with no automatic score. Matching and
 * sentence-building have no runner yet, so content must not rely on them (the linter does not forbid them; coverage notes do).
 */
export const SCORED_TYPES = new Set([
  'image-recognition',
  'audio-recognition',
  'listening-discrimination',
  'cloze',
  'sign-reading',
  'response-selection',
  'recall',
  'kana-input',
  'typing',
]);
export const LISTENING_TYPES = new Set(['audio-recognition', 'listening-discrimination']);
export const READING_TYPES = new Set(['sign-reading', 'cloze']);

const isJa = (s: string) => /[぀-ヿ一-鿿]/.test(s);

/** Converts an authored exercise to a runnable question, or null for unscored types / malformed data. */
export function exerciseQuestion(e: Exercise, imageUrl?: string): Question | null {
  if (!SCORED_TYPES.has(e.type)) return null;
  const itemId = e.targets[0];
  if (!itemId) return null;
  const base = {
    itemId,
    skill: e.skill,
    explain: e.feedback.wrong,
  };
  const prompt = {
    instruction: e.prompt.instruction ?? 'Choose the best answer.',
    ...(e.prompt.text ? { text: e.prompt.text } : {}),
    ...(e.prompt.tts || e.prompt.audio ? { speak: e.prompt.tts ?? e.prompt.text ?? '' } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
  };
  if (e.options && e.options.length >= 2) {
    const idx = Number(e.answer[0]);
    if (!Number.isInteger(idx) || idx < 0 || idx >= e.options.length) return null;
    return {
      ...base,
      kind: 'choice',
      prompt,
      // authored order is not display order: the correct option must not sit in a predictable place
      options: shuffle(e.options.map((label, i) => ({ id: String(i), label, ja: isJa(label) }))),
      answerId: String(idx),
    };
  }
  const accepted = [...e.answer.map(String), ...(e.acceptedAnswers ?? [])];
  if (!accepted.length) return null;
  return { ...base, kind: 'type', prompt, accepted };
}
