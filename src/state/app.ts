import { signal, computed } from '@preact/signals';
import {
  getDb,
  getMeta,
  getProfile,
  setMeta,
  updateProfile,
  getSetting,
  setSetting,
  type Db,
  type ProfileRecord,
} from '../data';

export type ThemeChoice = 'system' | 'light' | 'dark' | 'contrast';
export type RomajiMode = 'auto' | 'always' | 'off';
export interface Settings {
  theme: ThemeChoice;
  furigana: boolean;
  romaji: RomajiMode;
  audioSpeed: 1 | 0.7;
  textScale: number; // percent, 100-200
  reduceMotion: boolean;
  desiredRetention: number;
}
export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  furigana: true,
  romaji: 'auto',
  audioSpeed: 1,
  textScale: 100,
  reduceMotion: false,
  desiredRetention: 0.9,
};

export const dbRef = signal<Db | null>(null);
export const dbError = signal<string | null>(null);
export const profile = signal<ProfileRecord | null>(null);
export const settings = signal<Settings>({ ...DEFAULT_SETTINGS });
export const onboarded = signal<boolean | null>(null);
export const ready = computed(() => dbRef.value !== null && onboarded.value !== null);

/** The database handle; throws if called before the app finished loading. */
export function db(): Db {
  if (!dbRef.value) throw new Error('Database not ready');
  return dbRef.value;
}

export function applyDisplay(s: Settings): void {
  const el = document.documentElement;
  el.dataset['theme'] = s.theme;
  el.dataset['motion'] = s.reduceMotion ? 'reduce' : 'auto';
  el.style.setProperty('--text-scale', String(s.textScale / 100));
}

export async function loadApp(): Promise<void> {
  try {
    const d = await getDb();
    dbRef.value = d;
    const loaded: Settings = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[])
      (loaded[k] as unknown) = await getSetting(d, k, DEFAULT_SETTINGS[k]);
    settings.value = loaded;
    applyDisplay(loaded);
    profile.value = (await getProfile(d)) ?? null;
    let done = (await getMeta<boolean>(d, 'onboarded')) ?? false;
    if (!done && profile.value) {
      // A restored backup carries the profile but not the per-install flag.
      await setMeta(d, 'onboarded', true);
      done = true;
    }
    onboarded.value = done;
  } catch (e) {
    dbError.value = (e as Error).message || 'IndexedDB is unavailable';
  }
}

export async function saveSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  const next = { ...settings.value, [key]: value };
  settings.value = next;
  applyDisplay(next);
  await setSetting(db(), key, value);
}

export async function saveProfile(patch: Partial<Omit<ProfileRecord, 'id'>>): Promise<void> {
  profile.value = await updateProfile(db(), patch);
}

export async function finishOnboarding(): Promise<void> {
  await setMeta(db(), 'onboarded', true);
  onboarded.value = true;
}

/** After restoring a backup the in-memory copies are stale; reload them. */
export async function reloadAfterRestore(): Promise<void> {
  await loadApp();
}
