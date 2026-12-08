// npm run content:lint -- [contentRoot]
import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { lintContent } from './lib/lint.mjs';
import { loadContent } from './lib/util.mjs';

const root = process.argv[2] ?? 'content';
const c = await loadContent(root);
const { errors, warnings, stats } = await lintContent(c);
for (const a of c.audio.clips)
  await access(join(root, a.file)).catch(() => errors.push(`${a.id}: audio file ${a.file} does not exist`));
for (const i of c.images.images)
  await access(join(root, i.file)).catch(() => errors.push(`${i.id}: image file ${i.file} does not exist`));
for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  console.error(`Content lint FAILED (${errors.length} errors):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
console.log(`Content lint OK: ${JSON.stringify(stats)}`);
