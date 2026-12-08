import { ROWS, toKatakana } from './data';

/** Romaji -> kana input method for typing answers. Accepts Hepburn and common Nihon/Kunrei spellings. */
const TABLE = new Map<string, string>();
for (const row of ROWS) for (const ch of row.chars) if (ch.romaji !== 'n') TABLE.set(ch.romaji, ch.hira);
const EXTRA: Record<string, string> = {
  si: 'し',
  ti: 'ち',
  tu: 'つ',
  hu: 'ふ',
  zi: 'じ',
  di: 'ぢ',
  du: 'づ',
  sya: 'しゃ',
  syu: 'しゅ',
  syo: 'しょ',
  tya: 'ちゃ',
  tyu: 'ちゅ',
  tyo: 'ちょ',
  zya: 'じゃ',
  zyu: 'じゅ',
  zyo: 'じょ',
  jya: 'じゃ',
  jyu: 'じゅ',
  jyo: 'じょ',
  cya: 'ちゃ',
  cyu: 'ちゅ',
  cyo: 'ちょ',
  wo: 'を',
  "n'": 'ん',
  nn: 'ん',
  a: 'あ',
  i: 'い',
  u: 'う',
  e: 'え',
  o: 'お',
  la: 'ぁ',
  li: 'ぃ',
  lu: 'ぅ',
  le: 'ぇ',
  lo: 'ぉ',
  xa: 'ぁ',
  xi: 'ぃ',
  xu: 'ぅ',
  xe: 'ぇ',
  xo: 'ぉ',
  lya: 'ゃ',
  lyu: 'ゅ',
  lyo: 'ょ',
  xya: 'ゃ',
  xyu: 'ゅ',
  xyo: 'ょ',
  ltu: 'っ',
  xtu: 'っ',
  ltsu: 'っ',
  xtsu: 'っ',
  '-': 'ー',
};
for (const [k, v] of Object.entries(EXTRA)) TABLE.set(k, v);
const KEYS = [...TABLE.keys()].sort((a, b) => b.length - a.length);
const PREFIXES = new Set<string>();
for (const k of KEYS) for (let i = 1; i < k.length; i++) PREFIXES.add(k.slice(0, i));
const CONSONANT = /^[bcdfghjkmpqrstvwyz]$/;

/** Converts a romaji string to hiragana. A trailing incomplete syllable (e.g. "k", "sh") is kept as typed. */
export function romajiToHiragana(input: string): string {
  const s = input.toLowerCase();
  let out = '';
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    if (rest[0] === 'n') {
      const next = rest[1];
      if (next === undefined) {
        out += 'ん';
        i += 1;
        continue;
      }
      if (next === "'") {
        out += 'ん';
        i += 2;
        continue;
      }
      if (next === 'n') {
        out += 'ん';
        i += /[aiueoy]/.test(rest[2] ?? '') ? 1 : 2;
        continue;
      }
      if (!/[aiueoy]/.test(next)) {
        out += 'ん';
        i += 1;
        continue;
      }
    }
    const hit = KEYS.find((k) => rest.startsWith(k));
    if (hit) {
      out += TABLE.get(hit);
      i += hit.length;
      continue;
    }
    const ch = s[i] as string;
    const next = s[i + 1];
    if (next !== undefined && ch === next && CONSONANT.test(ch)) {
      out += 'っ';
      i += 1;
    } else if (PREFIXES.has(rest)) {
      out += rest; // incomplete tail; keep what the learner typed
      break;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

export const romajiToKatakana = (s: string) => toKatakana(romajiToHiragana(s));

/** Splits kana into morae: small ゃゅょぁぃぅぇぉ join the previous kana; っ, ん, ー and every other kana are one mora each. */
export function moras(kana: string): string[] {
  const out: string[] = [];
  for (const ch of [...kana]) {
    if (/[ゃゅょぁぃぅぇぉャュョァィゥェォ]/.test(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}
