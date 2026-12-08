import type { PackData, PackIndex, PackIndexEntry } from './types';

export const PACK_CACHE_PREFIX = 'packs-v';
export const PACK_CACHE = `${PACK_CACHE_PREFIX}1`;

/** Thrown when a pack is not on the device. The UI turns this into a "Download chapter" prompt, never a blank screen. */
export class PackMissingError extends Error {
  constructor(public readonly packId: string) {
    super(`Pack ${packId} is not downloaded`);
  }
}
export class PackIntegrityError extends Error {}

export interface LoaderEnv {
  fetch: typeof fetch;
  caches: CacheStorage;
  /** Absolute base URL of the app, e.g. https://x.github.io/japanase-pathway/ */
  baseUrl: string;
}

export function defaultEnv(): LoaderEnv {
  return { fetch: (i, n) => fetch(i, n), caches, baseUrl: new URL(import.meta.env.BASE_URL, location.href).href };
}

export async function sha256Prefixed(data: ArrayBuffer): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', data);
  return 'sha256:' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const packUrl = (env: LoaderEnv, path: string) => new URL(`packs/${path}`, env.baseUrl).href;

/** Content manifest. Network first (so new packs appear), cached copy when offline. */
export async function fetchIndex(env: LoaderEnv): Promise<PackIndex> {
  const cache = await env.caches.open(PACK_CACHE);
  const url = packUrl(env, 'index.json');
  try {
    const res = await env.fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await cache.put(url, res.clone());
    return (await res.json()) as PackIndex;
  } catch (e) {
    const hit = await cache.match(url);
    if (hit) return (await hit.json()) as PackIndex;
    throw e;
  }
}

export interface DownloadProgress {
  doneBytes: number;
  totalBytes: number;
  file: string;
}

/**
 * Explicit chapter download: every file is fetched, its SHA-256 verified, and only after ALL files verify are they
 * written to the cache, so a failed or interrupted download leaves nothing half-installed. Old versions of the same
 * pack are then removed.
 */
export async function downloadPack(
  env: LoaderEnv,
  entry: PackIndexEntry,
  onProgress?: (p: DownloadProgress) => void,
): Promise<void> {
  const totalBytes = entry.files.reduce((n, f) => n + f.bytes, 0);
  let doneBytes = 0;
  const staged: [string, Response][] = [];
  for (const f of entry.files) {
    const url = packUrl(env, f.path);
    const res = await env.fetch(url);
    if (!res.ok) throw new Error(`Download failed (${res.status}) for ${f.path}`);
    const copy = res.clone();
    const got = await sha256Prefixed(await res.arrayBuffer());
    if (got !== f.sha256) throw new PackIntegrityError(`${f.path}: hash mismatch (expected ${f.sha256}, got ${got})`);
    staged.push([url, copy]);
    doneBytes += f.bytes;
    onProgress?.({ doneBytes, totalBytes, file: f.path });
  }
  const cache = await env.caches.open(PACK_CACHE);
  for (const [url, res] of staged) await cache.put(url, res);
  const keep = new Set(entry.files.map((f) => packUrl(env, f.path)));
  const prefix = packUrl(env, `${entry.packId}/`);
  for (const req of await cache.keys()) if (req.url.startsWith(prefix) && !keep.has(req.url)) await cache.delete(req);
}

export async function isPackInstalled(env: LoaderEnv, entry: PackIndexEntry): Promise<boolean> {
  const cache = await env.caches.open(PACK_CACHE);
  for (const f of entry.files) if (!(await cache.match(packUrl(env, f.path)))) return false;
  return true;
}

/** Reads a downloaded pack from the cache (cache-first, no network). Throws PackMissingError if absent. */
export async function loadPack(env: LoaderEnv, entry: PackIndexEntry): Promise<PackData> {
  const cache = await env.caches.open(PACK_CACHE);
  const main = entry.files[0];
  const hit = main ? await cache.match(packUrl(env, main.path)) : undefined;
  if (!hit) throw new PackMissingError(entry.packId);
  return (await hit.json()) as PackData;
}

export async function removePack(env: LoaderEnv, entry: PackIndexEntry): Promise<void> {
  const cache = await env.caches.open(PACK_CACHE);
  for (const f of entry.files) await cache.delete(packUrl(env, f.path));
}

/** Human size for the pre-download warning. */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** Object URL for a downloaded asset (image or audio) so media works offline without extra service-worker routes. */
export async function assetUrl(env: LoaderEnv, entry: PackIndexEntry, assetPath: string): Promise<string | undefined> {
  const file = entry.files.find((f) => f.path.endsWith(`/${assetPath}`));
  if (!file) return undefined;
  const hit = await (await env.caches.open(PACK_CACHE)).match(packUrl(env, file.path));
  return hit ? URL.createObjectURL(await hit.blob()) : undefined;
}
