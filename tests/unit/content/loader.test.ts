// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  PackIntegrityError,
  PackMissingError,
  downloadPack,
  fetchIndex,
  isPackInstalled,
  loadPack,
  sha256Prefixed,
  type LoaderEnv,
} from '../../../src/content/loader';
import type { PackIndexEntry } from '../../../src/content/types';

class FakeCache {
  store = new Map<string, Response>();
  async put(u: string | Request, r: Response) {
    this.store.set(typeof u === 'string' ? u : u.url, r.clone());
  }
  async match(u: string) {
    return this.store.get(u)?.clone();
  }
  async delete(u: string | Request) {
    return this.store.delete(typeof u === 'string' ? u : u.url);
  }
  async keys() {
    return [...this.store.keys()].map((url) => ({ url }) as Request);
  }
}
const BASE = 'https://x.test/app/';

async function setup(files: Record<string, string>, offline = false) {
  const cache = new FakeCache();
  const entry: PackIndexEntry = {
    packId: 'p',
    version: '1.0.0',
    title: 't',
    destinations: [],
    requires: [],
    audioBytes: 0,
    licenceIds: [],
    files: [],
  };
  for (const [path, body] of Object.entries(files))
    entry.files.push({
      path,
      sha256: await sha256Prefixed(new TextEncoder().encode(body).buffer as ArrayBuffer),
      bytes: body.length,
    });
  const env: LoaderEnv = {
    baseUrl: BASE,
    caches: { open: async () => cache } as unknown as CacheStorage,
    fetch: (async (u: string) => {
      if (offline) throw new TypeError('offline');
      const path = String(u).replace(`${BASE}packs/`, '');
      if (path === 'index.json')
        return new Response(JSON.stringify({ schemaVersion: '1.0.0', contentVersion: '1', packs: [entry], remap: {} }));
      const body = files[path];
      return body === undefined ? new Response('', { status: 404 }) : new Response(body);
    }) as typeof fetch,
  };
  return { env, entry, cache };
}

describe('pack loader', () => {
  it('downloads, verifies and then loads a pack from cache with no network', async () => {
    const { env, entry } = await setup({
      'p/1.0.0/pack.a.json': JSON.stringify({ packId: 'p', scenes: [] }),
      'p/1.0.0/audio/a.opus': 'AUDIO',
    });
    expect(await isPackInstalled(env, entry)).toBe(false);
    await expect(loadPack(env, entry)).rejects.toBeInstanceOf(PackMissingError);
    const progress: number[] = [];
    await downloadPack(env, entry, (p) => progress.push(p.doneBytes));
    expect(progress.at(-1)).toBe(entry.files.reduce((n, f) => n + f.bytes, 0));
    expect(await isPackInstalled(env, entry)).toBe(true);
    env.fetch = (async () => {
      throw new TypeError('offline');
    }) as typeof fetch;
    expect((await loadPack(env, entry)).packId).toBe('p');
  });

  it('rejects a corrupted file and installs nothing', async () => {
    const { env, entry, cache } = await setup({ 'p/1.0.0/pack.a.json': '{}', 'p/1.0.0/audio/a.opus': 'AUDIO' });
    entry.files[1]!.sha256 = 'sha256:' + '0'.repeat(64);
    await expect(downloadPack(env, entry)).rejects.toBeInstanceOf(PackIntegrityError);
    expect(cache.store.size).toBe(0);
  });

  it('a failed fetch part-way installs nothing', async () => {
    const { env, entry, cache } = await setup({ 'p/1.0.0/pack.a.json': '{}' });
    entry.files.push({ path: 'p/1.0.0/missing.bin', sha256: 'sha256:x', bytes: 1 });
    await expect(downloadPack(env, entry)).rejects.toThrow(/404/);
    expect(cache.store.size).toBe(0);
  });

  it('removes older versions of the same pack after a successful download', async () => {
    const { env, entry, cache } = await setup({ 'p/2.0.0/pack.b.json': '{}' });
    await cache.put(`${BASE}packs/p/1.0.0/pack.a.json`, new Response('old'));
    await downloadPack(env, entry);
    expect([...cache.store.keys()]).toEqual([`${BASE}packs/p/2.0.0/pack.b.json`]);
  });

  it('serves the index from cache when offline', async () => {
    const { env, entry } = await setup({ 'p/1.0.0/pack.a.json': '{}' });
    expect((await fetchIndex(env)).packs[0]?.packId).toBe(entry.packId);
    env.fetch = (async () => {
      throw new TypeError('offline');
    }) as typeof fetch;
    expect((await fetchIndex(env)).packs).toHaveLength(1);
  });
});
