// Emits content packs to <out>/packs/<packId>/<version>/ with content-hashed names, plus <out>/packs/index.json.
// Usage: node scripts/build-packs.mjs [outDir=dist] [contentRoot=content]
import { mkdir, writeFile, copyFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { sha256, loadContent, readJson } from './lib/util.mjs';

const out = process.argv[2] ?? 'dist';
const root = process.argv[3] ?? 'content';
const c = await loadContent(root);
const pkg = await readJson('package.json');
const files = new Map();

const entries = [];
let audioTotal = 0;
for (const p of c.packs) {
  const dests = new Set(p.destinations);
  const inPack = (it) => dests.has(it.trace?.destination);
  const vocab = c.vocab.filter(inPack);
  const kanji = c.kanji.filter(inPack);
  const grammar = c.grammar.filter(inPack);
  const sentenceIds = new Set([
    ...grammar.flatMap((g) => g.examples),
    ...c.sentences
      .filter((s) => s.id)
      .map((s) => s.id)
      .filter((id) => grammar.some((g) => g.examples.includes(id))),
  ]);
  const sentences = c.sentences.filter((s) => sentenceIds.has(s.id));
  const text = JSON.stringify({ vocab, kanji, grammar, sentences, scenes: p.scenes, exercises: p.exercises });
  const audioIds = new Set([...text.matchAll(/"(aud:[^"]+)"/g)].map((m) => m[1]));
  const imageIds = new Set([...text.matchAll(/"(img:[^"]+)"/g)].map((m) => m[1]));
  for (const k of kanji) if (k.strokeData) imageIds.add(`img:kvg-${k.strokeData.slice(4)}`);
  const clips = c.audio.clips.filter((a) => audioIds.has(a.id) || [...audioIds].includes(a.slowOf));
  const images = c.images.images.filter((i) => imageIds.has(i.id));
  const body = JSON.stringify(
    {
      schemaVersion: p.schemaVersion,
      packId: p.packId,
      version: p.version,
      title: p.title,
      destinations: p.destinations,
      vocab,
      kanji,
      grammar,
      sentences,
      scenes: p.scenes,
      exercises: p.exercises,
      audio: clips,
      images,
    },
    null,
    0,
  );
  const hash = sha256(body);
  const dir = join('packs', p.packId, p.version);
  const rel = `${p.packId}/${p.version}/pack.${hash.slice(7, 15)}.json`;
  await mkdir(join(out, dir), { recursive: true });
  await writeFile(join(out, 'packs', rel), body);
  const fileList = [{ path: rel, sha256: hash, bytes: Buffer.byteLength(body) }];
  let audioBytes = 0;
  for (const asset of [...clips.map((a) => a.file), ...images.map((i) => i.file)]) {
    const data = await readFile(join(root, asset)).catch(() => null);
    if (!data) throw new Error(`${p.packId}: asset ${asset} is referenced but missing`);
    const arel = `${p.packId}/${p.version}/${asset}`;
    await mkdir(dirname(join(out, 'packs', arel)), { recursive: true });
    await copyFile(join(root, asset), join(out, 'packs', arel));
    fileList.push({ path: arel, sha256: sha256(data), bytes: data.length });
    if (asset.startsWith('audio/')) audioBytes += data.length;
  }
  audioTotal += audioBytes;
  const licenceIds = [
    ...new Set(
      [
        'LIC-ORIGINAL',
        ...vocab.map((v) => v.source?.licence),
        ...kanji.flatMap((k) => k.source?.licence ?? []),
        ...clips.map((a) => a.licence),
        ...images.map((i) => i.licence),
      ].filter(Boolean),
    ),
  ].sort();
  entries.push({
    packId: p.packId,
    version: p.version,
    title: p.title,
    destinations: p.destinations,
    requires: p.requires ?? [],
    files: fileList,
    audioBytes,
    licenceIds,
  });
}
const index = {
  schemaVersion: '1.0.0',
  projectId: 'nihon-journey',
  contentVersion: pkg.contentVersion ?? pkg.version,
  packs: entries,
  remap: c.remap.remap,
};
await mkdir(join(out, 'packs'), { recursive: true });
await writeFile(join(out, 'packs', 'index.json'), JSON.stringify(index, null, 1));
console.log(
  `build-packs: ${entries.length} packs, ${entries.reduce((n, e) => n + e.files.length, 0)} files, ${(audioTotal / 1024).toFixed(0)} KB audio -> ${out}/packs`,
);
void files;
