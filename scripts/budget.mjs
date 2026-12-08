// Size budgets: site < 300 MB, any pack < 40 MB, first-load JS < 200 KB gzipped.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const MB = 1024 * 1024;
const dist = process.argv[2] ?? 'dist';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const files = await walk(dist);
let total = 0;
let jsGz = 0;
for (const f of files) {
  total += (await stat(f)).size;
  // sw.js and workbox-*.js are not part of first load.
  if (f.endsWith('.js') && /assets[\\/]/.test(f)) jsGz += gzipSync(await readFile(f)).length;
}
const packBytes = new Map();
for (const f of files) {
  const m = f.match(/[\\/]packs[\\/]([^\\/]+)[\\/]/);
  if (m) packBytes.set(m[1], (packBytes.get(m[1]) ?? 0) + (await stat(f)).size);
}
const errors = [];
if (total > 300 * MB) errors.push(`site is ${(total / MB).toFixed(1)} MB (limit 300 MB)`);
if (jsGz > 200 * 1024) errors.push(`first-load JS is ${(jsGz / 1024).toFixed(1)} KB gzipped (limit 200 KB)`);
for (const [id, b] of packBytes) if (b > 40 * MB) errors.push(`pack ${id} is ${(b / MB).toFixed(1)} MB (limit 40 MB)`);
console.log(`site ${(total / MB).toFixed(2)} MB, JS ${(jsGz / 1024).toFixed(1)} KB gzipped, ${packBytes.size} packs`);
if (errors.length) {
  console.error(`Budget FAILED:\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
