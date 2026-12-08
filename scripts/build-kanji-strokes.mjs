// Copies KanjiVG SVGs (CC BY-SA 3.0, LIC-KANJIVG) for the characters in content/lexicon/wanted-kanji.json.
// Usage: node scripts/build-kanji-strokes.mjs <kanjivg/kanji dir> [contentRoot=content]
import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { readJson } from './lib/util.mjs';

export const kvgName = (ch) => ch.codePointAt(0).toString(16).padStart(5, '0');

if (import.meta.url === `file://${process.argv[1]}`) {
  const [srcDir, root = 'content'] = process.argv.slice(2);
  if (!srcDir) throw new Error('usage: build-kanji-strokes.mjs <kanjivg kanji dir> [contentRoot]');
  const wanted = await readJson(join(root, 'lexicon', 'wanted-kanji.json'));
  await mkdir(join(root, 'kanji-strokes'), { recursive: true });
  const missing = [];
  for (const ch of wanted)
    await copyFile(join(srcDir, `${kvgName(ch)}.svg`), join(root, 'kanji-strokes', `${kvgName(ch)}.svg`)).catch(() =>
      missing.push(ch),
    );
  if (missing.length) {
    console.error(`build-kanji-strokes: no KanjiVG file for ${missing.join(' ')}`);
    process.exit(1);
  }
  console.log(
    `copied ${wanted.length} stroke files. Add them to content/licences/manifest.json (LIC-KANJIVG) and ATTRIBUTION.md.`,
  );
}
