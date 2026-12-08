import type { Exercise, Level } from '../content/types';
import { LISTENING_TYPES, exerciseQuestion } from './exercise';
import { shuffle, type Question } from './build';

/**
 * Exam-style mock: the three JLPT sections (vocabulary and kanji, grammar and reading, listening), each timed, with no
 * feedback and no going back to an earlier section. Built only from this app's own items, so it is not an official
 * test and has no scaled score. Timing is a pace (seconds per question), not the official limit.
 */
export type ExamLevel = 'N5' | 'N4' | 'N3' | 'N2';
export const EXAM_LEVELS: ExamLevel[] = ['N5', 'N4', 'N3', 'N2'];

export interface ExamSection {
  id: 'vocab' | 'grammar' | 'listening';
  name: string;
  secondsPerQuestion: number;
  want: number;
  pick: (e: Exercise) => boolean;
}
export const SECTIONS: ExamSection[] = [
  {
    id: 'vocab',
    name: 'Vocabulary and kanji',
    secondsPerQuestion: 40,
    want: 20,
    pick: (e) => e.type === 'sign-reading',
  },
  {
    id: 'grammar',
    name: 'Grammar and reading',
    secondsPerQuestion: 60,
    want: 15,
    pick: (e) => e.type === 'cloze' || e.type === 'response-selection',
  },
  {
    id: 'listening',
    name: 'Listening',
    secondsPerQuestion: 60,
    want: 10,
    pick: (e) => LISTENING_TYPES.has(e.type),
  },
];

export interface BuiltSection {
  id: ExamSection['id'];
  name: string;
  seconds: number;
  questions: Question[];
}

/** S0 (the pre-level start of the journey) counts with N5. */
export const levelMatches = (itemLevel: Level | undefined, exam: ExamLevel) =>
  exam === 'N5' ? itemLevel === 'N5' || itemLevel === 'S0' : itemLevel === exam;

/** Multiple-choice questions only (typing questions are not marked the same way in a timed exam). */
export function buildExam(
  level: ExamLevel,
  exercises: Exercise[],
  levelOf: (e: Exercise) => Level | undefined,
): BuiltSection[] {
  return SECTIONS.map((s) => {
    const questions = shuffle(exercises.filter((e) => s.pick(e) && levelMatches(levelOf(e), level)))
      .flatMap((e) => {
        const q = exerciseQuestion(e);
        return q && q.kind === 'choice' ? [q] : [];
      })
      .slice(0, s.want);
    return { id: s.id, name: s.name, seconds: questions.length * s.secondsPerQuestion, questions };
  });
}
