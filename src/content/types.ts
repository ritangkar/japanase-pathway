import type { Skill } from '../data/schema';

export type Level = 'S0' | 'N5' | 'N4' | 'N3' | 'N2';
export type Register = 'casual' | 'polite' | 'honorific' | 'humble' | 'neutral' | 'written';

export interface Trace {
  stage: string;
  chapter: string;
  destination: string;
  scenarios: string[];
  exercises: string[];
}
export interface VocabItem {
  id: string;
  surface: string;
  reading: string;
  pos: string[];
  register: Register;
  level: Level;
  category: string;
  glosses: { lang: 'en'; text: string }[];
  image?: string;
  audio?: string[];
  trace: Trace;
  confusables?: string[];
  review: { skills: Skill[] };
  reviewStatus: 'unreviewed' | 'reviewed';
}
export interface KanjiItem {
  id: string;
  character: string;
  meanings: string[];
  readings: { on: string[]; kun: string[] };
  strokeCount: number;
  strokeData?: string;
  level: Level;
  examples: { word: string; reading: string; vocab: string }[];
  trace: Trace;
  exercises: string[];
}
export interface GrammarItem {
  id: string;
  pattern: string;
  level: Level;
  register: Register;
  summary: string;
  notes: { lang: 'en'; text: string }[];
  examples: string[];
  firstScene: string;
  recycledIn?: string[];
  exercises: string[];
  trace: Trace;
  reviewStatus: 'unreviewed' | 'reviewed';
}
export interface Sentence {
  id: string;
  ja: string;
  reading: string;
  register: Register;
  en: string;
  audio?: string;
}
export interface Choice {
  id: string;
  ja: string;
  reading: string;
  register?: Register;
  correct: boolean;
  next: string;
  consequence: string;
  critical?: boolean;
}
export interface Turn {
  id: string;
  speaker: string;
  ja?: string;
  reading?: string;
  en?: string;
  register?: Register;
  audio?: string;
  next?: string;
  end?: boolean;
  choices?: Choice[];
}
export interface Scene {
  id: string;
  destination: string;
  title: string;
  objectives: { id: string; text: string }[];
  stages: string[];
  explore: { image: string; narration?: string; hotspots: { id: string; vocab: string; x: number; y: number }[] };
  observe: string[];
  listen?: { id: string; ja: string; reading?: string; audio?: string; gist?: string }[];
  dialogues: { id: string; start: string; turns: Turn[] }[];
  practise: string[];
  retain?: string[];
  culture?: { text: string; source: string }[];
  mastery: { requiredItems: string[]; minLearnedPct: number; minSuccessfulReviews: number; maxCriticalErrors: number };
}
export interface Exercise {
  id: string;
  type: string;
  skill: Skill;
  prompt: { text?: string; image?: string; audio?: string; tts?: string; instruction?: string };
  options?: string[];
  answer: (number | string)[];
  acceptedAnswers?: string[];
  distractorRule?: string;
  targets: string[];
  feedback: { wrong: string; right?: string };
  critical?: boolean;
}
export interface PackData {
  schemaVersion: string;
  packId: string;
  version: string;
  title: string;
  destinations: string[];
  vocab: VocabItem[];
  kanji: KanjiItem[];
  grammar: GrammarItem[];
  sentences: Sentence[];
  scenes: Scene[];
  exercises: Exercise[];
  audio: { id: string; file: string; textHash: string; slowOf?: string }[];
  images: { id: string; file: string; alt: string }[];
}
export interface PackIndexEntry {
  packId: string;
  version: string;
  title: string;
  destinations: string[];
  requires: string[];
  files: { path: string; sha256: string; bytes: number }[];
  audioBytes: number;
  licenceIds: string[];
}
export interface PackIndex {
  schemaVersion: string;
  contentVersion: string;
  packs: PackIndexEntry[];
  remap: Record<string, string>;
}
