import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

export const sha256 = (text) => 'sha256:' + createHash('sha256').update(text).digest('hex');
export const nfc = (s) => s.normalize('NFC');
export const textHash = (s) => sha256(nfc(s));

export async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw new Error(`${path}: ${e.message}`, { cause: e });
  }
}

export async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

export async function listDirs(p) {
  try {
    return (await readdir(p, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

const HIRA_OFFSET = 0x60;
/** Katakana -> hiragana; drops spaces and punctuation so readings compare by sound only. */
export function normKana(s) {
  return [...s.normalize('NFKC')]
    .map((c) => {
      const code = c.codePointAt(0);
      return code >= 0x30a1 && code <= 0x30f6 ? String.fromCodePoint(code - HIRA_OFFSET) : c;
    })
    .join('')
    .replace(/[\s、。，．・？！?!「」『』（）()\-…〜~]/g, '');
}

export const KANJI_RE = /[一-鿿々]/g;

/** Loads all source content under `root` (default "content"). Missing files are treated as empty. */
export async function loadContent(root = 'content') {
  const lex = (n) => readJson(join(root, 'lexicon', n), []);
  const packs = [];
  for (const dir of await listDirs(join(root, 'packs'))) {
    const p = join(root, 'packs', dir, 'pack.json');
    if (await exists(p)) packs.push({ dir, file: p, ...(await readJson(p)) });
  }
  return {
    root,
    vocab: await lex('vocab.json'),
    kanji: await lex('kanji.json'),
    grammar: await lex('grammar.json'),
    sentences: await lex('sentences.json'),
    packs,
    audio: await readJson(join(root, 'audio', 'audio-manifest.json'), { schemaVersion: '1.0.0', clips: [] }),
    images: await readJson(join(root, 'images', 'image-manifest.json'), { schemaVersion: '1.0.0', images: [] }),
    remap: await readJson(join(root, 'remap.json'), { schemaVersion: '1.0.0', remap: {} }),
    registry: await readJson(join(root, 'id-registry.json'), { schemaVersion: '1.0.0', ids: [] }),
    reference: {
      ...(await readJson(join(root, 'reference', 'curriculum.json'))),
      amendments: await readJson(join(root, 'reference', 'amendments.json')).catch(() => ({})),
      professional: await readJson(join(root, 'reference', 'professional.json')).catch(() => ({ modules: [] })),
    },
  };
}
