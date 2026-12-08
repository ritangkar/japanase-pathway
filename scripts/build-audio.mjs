// Builds content/audio/audio-manifest.json from content/audio/clips.json (hand-maintained source list of clips)
// and the displayed text each clip is referenced from. textHash = sha256(NFC text).
// With no clips.json the manifest is empty and the app uses device TTS (open decision OQ-01).
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { collectAudioRefs } from './lib/lint.mjs';
import { loadContent, readJson, textHash } from './lib/util.mjs';

const root = process.argv[2] ?? 'content';
const c = await loadContent(root);
const src = await readJson(join(root, 'audio', 'clips.json'), { clips: [] });
const refs = new Map(collectAudioRefs(c).map((r) => [r.id, r]));
const problems = [];
const clips = src.clips.map((x) => {
  const r = refs.get(x.id);
  if (!r?.text && !x.slowOf) problems.push(`${x.id}: not referenced from any content with text`);
  const base = x.slowOf ? refs.get(x.slowOf) : r;
  return { ...x, textHash: textHash(base?.text ?? '') };
});
if (problems.length) {
  console.error(`build-audio FAILED:\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
await writeFile(
  join(root, 'audio', 'audio-manifest.json'),
  JSON.stringify({ schemaVersion: '1.0.0', clips }, null, 2) + '\n',
);
console.log(`audio-manifest.json written: ${clips.length} clips`);
