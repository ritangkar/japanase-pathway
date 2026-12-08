// Licence guard: every file under content/ must be covered by a manifest entry whose
// licence id exists in content/licences/index.json and is not forbidden.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'content';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p.split('\\').join('/'));
  }
  return out;
}

export function matches(pattern, file) {
  if (pattern.endsWith('/**')) return file.startsWith(pattern.slice(0, -2));
  return pattern === file;
}

export function check(files, manifest, licences) {
  const errors = [];
  const ids = new Map(licences.licences.map((l) => [l.id, l]));
  for (const e of manifest.entries) {
    const l = ids.get(e.licence);
    if (!l) errors.push(`manifest entry "${e.path}": unknown licence id "${e.licence}"`);
    else if (l.forbidden) errors.push(`manifest entry "${e.path}": licence "${e.licence}" is not allowed`);
  }
  for (const f of files) {
    if (!manifest.entries.some((e) => matches(e.path, f))) errors.push(`${f}: no licence manifest entry`);
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = (await walk(root)).filter((f) => f !== 'content/licences/manifest.json');
  const manifest = JSON.parse(await readFile(`${root}/licences/manifest.json`, 'utf8'));
  const licences = JSON.parse(await readFile(`${root}/licences/index.json`, 'utf8'));
  const errors = check(files, manifest, licences);
  const ok = new Map(licences.licences.map((l) => [l.id, l]));
  for (const [file, key] of [
    ['audio/audio-manifest.json', 'clips'],
    ['images/image-manifest.json', 'images'],
  ]) {
    const m = JSON.parse(await readFile(`${root}/${file}`, 'utf8').catch(() => '{}'));
    for (const r of m[key] ?? []) {
      const l = ok.get(r.licence);
      if (!l || l.forbidden) errors.push(`${file}: ${r.id} has missing, unknown or forbidden licence "${r.licence}"`);
    }
  }
  if (errors.length) {
    console.error(`Licence guard FAILED:\n - ${errors.join('\n - ')}`);
    process.exit(1);
  }
  console.log(`Licence guard OK (${files.length} files, ${manifest.entries.length} manifest entries).`);
}
