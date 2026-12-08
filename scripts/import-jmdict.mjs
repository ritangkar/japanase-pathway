// Extracts a subset of JMdict (jmdict-simplified JSON, https://github.com/scriptin/jmdict-simplified) for the words
// listed in content/lexicon/wanted-vocab.json. Licence: EDRDG (LIC-JMDICT). Nothing outside the whitelist is copied.
// Usage: node scripts/import-jmdict.mjs <jmdict-eng.json> [contentRoot=content]
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readJson } from './lib/util.mjs';

export function extractJmdict(dict, wanted) {
  const out = [];
  const problems = [];
  for (const w of wanted) {
    const hits = dict.words.filter(
      (e) => e.kanji?.some((k) => k.text === w.surface) || (!w.kanjiOnly && e.kana.some((k) => k.text === w.surface)),
    );
    const pick = w.seq ? hits.filter((e) => String(e.id) === String(w.seq)) : hits;
    if (pick.length === 0) problems.push(`${w.surface}: not found in JMdict`);
    else if (pick.length > 1)
      problems.push(
        `${w.surface}: ${pick.length} entries (${pick.map((e) => e.id).join(', ')}); add "seq" to choose one`,
      );
    else {
      const e = pick[0];
      const kana = (e.kana.find((k) => !w.reading || k.text === w.reading) ?? e.kana[0]).text;
      out.push({
        id: w.id,
        jmdictSeq: String(e.id),
        surface: w.surface,
        reading: kana,
        pos: [...new Set(e.sense.flatMap((s) => s.partOfSpeech))],
        glosses: e.sense.slice(0, 3).flatMap((s) => s.gloss.filter((g) => g.lang === 'eng').map((g) => g.text)),
        common: !!(e.kanji?.some((k) => k.common) || e.kana.some((k) => k.common)),
        licence: 'LIC-JMDICT',
      });
    }
  }
  return { out, problems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [src, root = 'content'] = process.argv.slice(2);
  if (!src) throw new Error('usage: import-jmdict.mjs <jmdict-eng.json> [contentRoot]');
  const wanted = await readJson(join(root, 'lexicon', 'wanted-vocab.json'));
  const { out, problems } = extractJmdict(JSON.parse(await readFile(src, 'utf8')), wanted);
  if (problems.length) {
    console.error(`import-jmdict FAILED:\n - ${problems.join('\n - ')}`);
    process.exit(1);
  }
  await writeFile(join(root, 'lexicon', 'jmdict-subset.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(`jmdict-subset.json: ${out.length} entries`);
}
