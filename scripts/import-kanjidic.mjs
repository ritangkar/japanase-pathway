// Extracts a subset of KANJIDIC2 (jmdict-simplified kanjidic JSON) for characters in content/lexicon/wanted-kanji.json.
// Whitelisted fields only: literal, on/kun readings, meanings, stroke count. SKIP, Four Corner and Pinyin are never read.
// The KANJIDIC2 "jlpt" tag is the old four-level system and is deliberately NOT copied (see kanji_strategy).
// Usage: node scripts/import-kanjidic.mjs <kanjidic2-en.json> [contentRoot=content]
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readJson } from './lib/util.mjs';

export function extractKanjidic(dict, wanted) {
  const out = [];
  const problems = [];
  const byChar = new Map(dict.characters.map((ch) => [ch.literal, ch]));
  for (const ch of wanted) {
    const e = byChar.get(ch);
    if (!e) {
      problems.push(`${ch}: not found in KANJIDIC2`);
      continue;
    }
    const groups = e.readingMeaning?.groups ?? [];
    const readings = groups.flatMap((g) => g.readings ?? []);
    out.push({
      character: ch,
      on: readings.filter((r) => r.type === 'ja_on').map((r) => r.value),
      kun: readings.filter((r) => r.type === 'ja_kun').map((r) => r.value),
      meanings: groups.flatMap((g) => (g.meanings ?? []).filter((m) => m.lang === 'en').map((m) => m.value)),
      strokeCount: e.misc?.strokeCounts?.[0],
      grade: e.misc?.grade ?? null,
      licence: 'LIC-KANJIDIC2',
    });
  }
  return { out, problems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [src, root = 'content'] = process.argv.slice(2);
  if (!src) throw new Error('usage: import-kanjidic.mjs <kanjidic2-en.json> [contentRoot]');
  const wanted = await readJson(join(root, 'lexicon', 'wanted-kanji.json'));
  const { out, problems } = extractKanjidic(JSON.parse(await readFile(src, 'utf8')), wanted);
  if (problems.length) {
    console.error(`import-kanjidic FAILED:\n - ${problems.join('\n - ')}`);
    process.exit(1);
  }
  await writeFile(join(root, 'lexicon', 'kanjidic-subset.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(`kanjidic-subset.json: ${out.length} entries`);
}
