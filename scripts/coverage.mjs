// node scripts/coverage.mjs [outFile=dist/coverage.json] [contentRoot=content]
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { computeCoverage } from './lib/coverage.mjs';
import { loadContent, readJson } from './lib/util.mjs';

const out = process.argv[2] ?? 'dist/coverage.json';
const c = await loadContent(process.argv[3] ?? 'content');
const pkg = await readJson('package.json');
const cov = computeCoverage(c, pkg.contentVersion ?? pkg.version);
await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(cov, null, 2) + '\n');
for (const l of cov.levels)
  console.log(
    `${l.level}: grammar ${l.grammar.authored}/${l.grammar.target}, vocab ${l.vocabulary.authored}, kanji ${l.kanji.authored}`,
  );
console.log(
  `destinations authored: ${cov.destinations.filter((d) => d.status === 'authored').length}/${cov.destinations.length} -> ${out}`,
);
