import { signal } from '@preact/signals';
import {
  assetUrl,
  defaultEnv,
  downloadPack,
  fetchIndex,
  isPackInstalled,
  loadPack,
  PackMissingError,
  type DownloadProgress,
} from './loader';
import type {
  PackData,
  PackIndex,
  PackIndexEntry,
  Scene,
  VocabItem,
  Exercise,
  GrammarItem,
  Sentence,
  KanjiItem,
} from './types';

export const packIndex = signal<PackIndex | null>(null);
export const indexError = signal<string | null>(null);
export const installed = signal<Record<string, boolean>>({});
export const loadedPacks = signal<Record<string, PackData>>({});
export const progress = signal<Record<string, DownloadProgress | undefined>>({});
export const downloadError = signal<Record<string, string | undefined>>({});

export async function refreshIndex(): Promise<void> {
  try {
    const env = defaultEnv();
    const idx = await fetchIndex(env);
    packIndex.value = idx;
    indexError.value = null;
    const inst: Record<string, boolean> = {};
    for (const p of idx.packs) inst[p.packId] = await isPackInstalled(env, p);
    installed.value = inst;
    for (const p of idx.packs) if (inst[p.packId] && !loadedPacks.value[p.packId]) await openPack(p);
  } catch (e) {
    indexError.value = (e as Error).message;
  }
}

export async function openPack(entry: PackIndexEntry): Promise<void> {
  try {
    const data = await loadPack(defaultEnv(), entry);
    loadedPacks.value = { ...loadedPacks.value, [entry.packId]: data };
  } catch (e) {
    if (!(e instanceof PackMissingError)) throw e;
  }
}

export async function downloadChapter(entry: PackIndexEntry): Promise<void> {
  downloadError.value = { ...downloadError.value, [entry.packId]: undefined };
  try {
    await downloadPack(defaultEnv(), entry, (p) => (progress.value = { ...progress.value, [entry.packId]: p }));
    installed.value = { ...installed.value, [entry.packId]: true };
    await openPack(entry);
  } catch (e) {
    downloadError.value = { ...downloadError.value, [entry.packId]: (e as Error).message };
  } finally {
    progress.value = { ...progress.value, [entry.packId]: undefined };
  }
}

export const entryForDestination = (destId: string) =>
  packIndex.value?.packs.find((p) => p.destinations.includes(destId));
export function packForDestination(destId: string): PackData | undefined {
  const e = entryForDestination(destId);
  return e ? loadedPacks.value[e.packId] : undefined;
}
export const sceneFor = (destId: string): Scene | undefined =>
  packForDestination(destId)?.scenes.find((s) => s.destination === destId);

/** Lookup tables across every loaded pack. */
export function lookup() {
  const vocab = new Map<string, VocabItem>();
  const exercises = new Map<string, Exercise>();
  const grammar = new Map<string, GrammarItem>();
  const sentences = new Map<string, Sentence>();
  const kanji = new Map<string, KanjiItem>();
  for (const p of Object.values(loadedPacks.value)) {
    p.vocab.forEach((v) => vocab.set(v.id, v));
    p.exercises.forEach((e) => exercises.set(e.id, e));
    p.grammar.forEach((g) => grammar.set(g.id, g));
    p.sentences.forEach((s) => sentences.set(s.id, s));
    p.kanji.forEach((k) => kanji.set(k.id, k));
  }
  return { vocab, exercises, grammar, sentences, kanji };
}

const urlCache = new Map<string, string | undefined>();
/** Resolves an image or audio id of a loaded pack to an object URL, or undefined if the asset is not in the pack. */
export async function mediaUrl(packId: string, kind: 'img' | 'aud', id: string): Promise<string | undefined> {
  const key = `${packId}|${id}`;
  if (urlCache.has(key)) return urlCache.get(key);
  const pack = loadedPacks.value[packId];
  const entry = packIndex.value?.packs.find((p) => p.packId === packId);
  const rec = kind === 'img' ? pack?.images.find((i) => i.id === id) : pack?.audio.find((a) => a.id === id);
  const url = rec && entry ? await assetUrl(defaultEnv(), entry, rec.file) : undefined;
  urlCache.set(key, url);
  return url;
}
