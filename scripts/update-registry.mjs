// Records every currently defined content id in content/id-registry.json (append-only). Run before releasing a pack.
import { writeFile } from 'node:fs/promises';
import { loadContent } from './lib/util.mjs';

const c = await loadContent(process.argv[2] ?? 'content');
const ids = new Set(c.registry.ids);
for (const x of [
  ...c.vocab,
  ...c.kanji,
  ...c.grammar,
  ...c.sentences,
  ...c.packs.flatMap((p) => [...(p.scenes ?? []), ...(p.exercises ?? [])]),
])
  if (x.id) ids.add(x.id);
await writeFile(
  `${c.root}/id-registry.json`,
  JSON.stringify({ schemaVersion: '1.0.0', ids: [...ids].sort() }, null, 1) + '\n',
);
console.log(`id-registry.json: ${ids.size} ids`);
