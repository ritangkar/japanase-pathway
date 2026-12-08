/** IndexedDB schema (database `nihon-journey`). Source: handoff.json `indexeddb`. */
export const DB_NAME = 'nihon-journey';
export const SCHEMA_VERSION = 1;

export type Skill = 'recognise' | 'recall' | 'listen' | 'produce';

export interface ProfileRecord {
  id: 'me';
  name: string;
  timeBudgetMin: 60 | 75 | 90;
  goalDates: Record<string, string | null>;
  preferences: Record<string, unknown>;
}
export interface SettingRecord {
  key: string;
  value: unknown;
}
export interface ItemStateRecord {
  itemId: string;
  skill: Skill;
  state: 'new' | 'learning' | 'review' | 'relearning';
  stability: number;
  difficulty: number;
  due: number; // epoch ms
  lastReview: number | null;
  reps: number;
  lapses: number;
}
export interface ReviewRecord {
  id?: number;
  itemId: string;
  skill: Skill;
  ts: number;
  rating: 1 | 2 | 3 | 4;
  ms: number;
  scaffolds: number;
  peeks: number;
}
export interface MasteryRecord {
  id: string; // `item:…` or `dest:…`
  type: 'item' | 'dest';
  score: number;
  state: string;
}
export interface ProgressRecord {
  destinationId: string;
  state: 'locked' | 'unlocked' | 'mastered';
  mastered: boolean;
  attempts: number;
  bestSceneScore: number;
  /** Evidence from the latest scene attempts, used by the mastery rule. */
  evidence?: SceneEvidence;
  /** For chapter gates (ids like CH01-GATE): the best gate result. */
  gate?: { mixedPct: number; mockPct: number | null; criticalErrors: number };
}
export interface SceneEvidence {
  sceneCompleted: boolean;
  criticalErrors: number;
  listeningPassed: boolean;
  readingPassed: boolean;
}
export interface SessionRecord {
  id: string;
  date: string; // YYYY-MM-DD
  start: number;
  end: number | null;
  minutesActive: number;
  plan: unknown;
  completed: boolean;
}
export interface AchievementRecord {
  id: string;
  earnedAt: number;
  evidence: unknown;
}
export interface JournalRecord {
  id?: number;
  ts: number;
  kind: 'entry' | 'memory' | 'stamp';
  text: string;
  ref?: string;
  /** A memory's photo, shrunk and stored as a JPEG data URL so it is part of the JSON backup. */
  photo?: string;
}
export interface NoteRecord {
  id?: number;
  ts: number;
  content: string;
  ref?: string;
}
export interface PackRecord {
  packId: string;
  version: string;
  bytes: number;
  sha256: string;
  installedAt: number;
}
export interface RecordingRecord {
  id?: number;
  ts: number;
  audioId: string;
  blob: Blob;
}
export interface MetaRecord {
  key: string;
  value: unknown;
}

export interface StoreTypes {
  profile: ProfileRecord;
  settings: SettingRecord;
  items: ItemStateRecord;
  reviews: ReviewRecord;
  mastery: MasteryRecord;
  progress: ProgressRecord;
  sessions: SessionRecord;
  achievements: AchievementRecord;
  journal: JournalRecord;
  notes: NoteRecord;
  packs: PackRecord;
  recordings: RecordingRecord;
  meta: MetaRecord;
}
export type StoreName = keyof StoreTypes;

interface StoreDef {
  keyPath: string | string[];
  autoIncrement?: boolean;
  indexes?: Record<string, string | string[]>;
}

export const STORE_DEFS: { [K in StoreName]: StoreDef } = {
  profile: { keyPath: 'id' },
  settings: { keyPath: 'key' },
  items: { keyPath: ['itemId', 'skill'], indexes: { due: 'due', itemId: 'itemId', state: 'state' } },
  reviews: { keyPath: 'id', autoIncrement: true, indexes: { itemId: 'itemId', ts: 'ts' } },
  mastery: { keyPath: 'id', indexes: { type: 'type' } },
  progress: { keyPath: 'destinationId', indexes: { state: 'state' } },
  sessions: { keyPath: 'id', indexes: { date: 'date' } },
  achievements: { keyPath: 'id' },
  journal: { keyPath: 'id', autoIncrement: true, indexes: { ts: 'ts' } },
  notes: { keyPath: 'id', autoIncrement: true, indexes: { ts: 'ts' } },
  packs: { keyPath: 'packId' },
  recordings: { keyPath: 'id', autoIncrement: true, indexes: { ts: 'ts' } },
  meta: { keyPath: 'key' },
};

export const STORE_NAMES = Object.keys(STORE_DEFS) as StoreName[];

/** Stores that make up a backup. `packs` (re-downloadable), `recordings` (opt-in) and `meta` (per-install) are not. */
export const BACKUP_STORES = [
  'profile',
  'settings',
  'items',
  'reviews',
  'mastery',
  'progress',
  'sessions',
  'achievements',
  'journal',
  'notes',
] as const satisfies readonly StoreName[];
export type BackupStoreName = (typeof BACKUP_STORES)[number];
