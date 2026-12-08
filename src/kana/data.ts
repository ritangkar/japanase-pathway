/** Kana tables (Hepburn romaji). Original data: the kana and their standard readings are not copyrightable. */
export type Script = 'hiragana' | 'katakana';
export interface KanaChar {
  /** Hiragana form; the katakana form is derived. */
  hira: string;
  romaji: string;
}
export interface KanaRow {
  id: string;
  label: string;
  /** Introduction set: A = first five rows (blueprint "kana set A"), B = the rest of the basic kana, C = voiced, D = combinations. */
  set: 'A' | 'B' | 'C' | 'D';
  chars: KanaChar[];
}

const c = (hira: string, romaji: string): KanaChar => ({ hira, romaji });
export const ROWS: KanaRow[] = [
  { id: 'a', label: 'あ row', set: 'A', chars: [c('あ', 'a'), c('い', 'i'), c('う', 'u'), c('え', 'e'), c('お', 'o')] },
  {
    id: 'k',
    label: 'か row',
    set: 'A',
    chars: [c('か', 'ka'), c('き', 'ki'), c('く', 'ku'), c('け', 'ke'), c('こ', 'ko')],
  },
  {
    id: 's',
    label: 'さ row',
    set: 'A',
    chars: [c('さ', 'sa'), c('し', 'shi'), c('す', 'su'), c('せ', 'se'), c('そ', 'so')],
  },
  {
    id: 't',
    label: 'た row',
    set: 'A',
    chars: [c('た', 'ta'), c('ち', 'chi'), c('つ', 'tsu'), c('て', 'te'), c('と', 'to')],
  },
  {
    id: 'n',
    label: 'な row',
    set: 'A',
    chars: [c('な', 'na'), c('に', 'ni'), c('ぬ', 'nu'), c('ね', 'ne'), c('の', 'no')],
  },
  {
    id: 'h',
    label: 'は row',
    set: 'B',
    chars: [c('は', 'ha'), c('ひ', 'hi'), c('ふ', 'fu'), c('へ', 'he'), c('ほ', 'ho')],
  },
  {
    id: 'm',
    label: 'ま row',
    set: 'B',
    chars: [c('ま', 'ma'), c('み', 'mi'), c('む', 'mu'), c('め', 'me'), c('も', 'mo')],
  },
  { id: 'y', label: 'や row', set: 'B', chars: [c('や', 'ya'), c('ゆ', 'yu'), c('よ', 'yo')] },
  {
    id: 'r',
    label: 'ら row',
    set: 'B',
    chars: [c('ら', 'ra'), c('り', 'ri'), c('る', 'ru'), c('れ', 're'), c('ろ', 'ro')],
  },
  { id: 'w', label: 'わ row', set: 'B', chars: [c('わ', 'wa'), c('を', 'wo'), c('ん', 'n')] },
  {
    id: 'g',
    label: 'が row (゛)',
    set: 'C',
    chars: [c('が', 'ga'), c('ぎ', 'gi'), c('ぐ', 'gu'), c('げ', 'ge'), c('ご', 'go')],
  },
  {
    id: 'z',
    label: 'ざ row (゛)',
    set: 'C',
    chars: [c('ざ', 'za'), c('じ', 'ji'), c('ず', 'zu'), c('ぜ', 'ze'), c('ぞ', 'zo')],
  },
  {
    id: 'd',
    label: 'だ row (゛)',
    set: 'C',
    chars: [c('だ', 'da'), c('ぢ', 'ji'), c('づ', 'zu'), c('で', 'de'), c('ど', 'do')],
  },
  {
    id: 'b',
    label: 'ば row (゛)',
    set: 'C',
    chars: [c('ば', 'ba'), c('び', 'bi'), c('ぶ', 'bu'), c('べ', 'be'), c('ぼ', 'bo')],
  },
  {
    id: 'p',
    label: 'ぱ row (゜)',
    set: 'C',
    chars: [c('ぱ', 'pa'), c('ぴ', 'pi'), c('ぷ', 'pu'), c('ぺ', 'pe'), c('ぽ', 'po')],
  },
  { id: 'ky', label: 'き + ゃゅょ', set: 'D', chars: [c('きゃ', 'kya'), c('きゅ', 'kyu'), c('きょ', 'kyo')] },
  { id: 'sh', label: 'し + ゃゅょ', set: 'D', chars: [c('しゃ', 'sha'), c('しゅ', 'shu'), c('しょ', 'sho')] },
  { id: 'ch', label: 'ち + ゃゅょ', set: 'D', chars: [c('ちゃ', 'cha'), c('ちゅ', 'chu'), c('ちょ', 'cho')] },
  { id: 'ny', label: 'に + ゃゅょ', set: 'D', chars: [c('にゃ', 'nya'), c('にゅ', 'nyu'), c('にょ', 'nyo')] },
  { id: 'hy', label: 'ひ + ゃゅょ', set: 'D', chars: [c('ひゃ', 'hya'), c('ひゅ', 'hyu'), c('ひょ', 'hyo')] },
  { id: 'my', label: 'み + ゃゅょ', set: 'D', chars: [c('みゃ', 'mya'), c('みゅ', 'myu'), c('みょ', 'myo')] },
  { id: 'ry', label: 'り + ゃゅょ', set: 'D', chars: [c('りゃ', 'rya'), c('りゅ', 'ryu'), c('りょ', 'ryo')] },
  { id: 'gy', label: 'ぎ + ゃゅょ', set: 'D', chars: [c('ぎゃ', 'gya'), c('ぎゅ', 'gyu'), c('ぎょ', 'gyo')] },
  { id: 'j', label: 'じ + ゃゅょ', set: 'D', chars: [c('じゃ', 'ja'), c('じゅ', 'ju'), c('じょ', 'jo')] },
  { id: 'by', label: 'び + ゃゅょ', set: 'D', chars: [c('びゃ', 'bya'), c('びゅ', 'byu'), c('びょ', 'byo')] },
  { id: 'py', label: 'ぴ + ゃゅょ', set: 'D', chars: [c('ぴゃ', 'pya'), c('ぴゅ', 'pyu'), c('ぴょ', 'pyo')] },
];

export function toKatakana(s: string): string {
  return [...s].map((ch) => (ch >= 'ぁ' && ch <= 'ゖ' ? String.fromCodePoint(ch.codePointAt(0)! + 0x60) : ch)).join('');
}
export function toHiragana(s: string): string {
  return [...s].map((ch) => (ch >= 'ァ' && ch <= 'ヶ' ? String.fromCodePoint(ch.codePointAt(0)! - 0x60) : ch)).join('');
}
export const forScript = (hira: string, script: Script) => (script === 'hiragana' ? hira : toKatakana(hira));

/** SRS item id for a kana: `kana:あ` / `kana:ア`. */
export const kanaItemId = (hira: string, script: Script) => `kana:${forScript(hira, script)}`;

export function allKana(): (KanaChar & { row: KanaRow })[] {
  return ROWS.flatMap((row) => row.chars.map((ch) => ({ ...ch, row })));
}

/** Shapes and sounds that learners confuse. Distractors come from here first, then from the same row. */
const CONFUSABLE_GROUPS: string[][] = [
  ['ぬ', 'め'],
  ['れ', 'わ', 'ね'],
  ['さ', 'ち'],
  ['は', 'ほ'],
  ['る', 'ろ'],
  ['あ', 'お'],
  ['い', 'り'],
  ['き', 'さ'],
  ['め', 'ぬ'],
  ['ま', 'ほ'],
  ['こ', 'に'],
  ['す', 'む'],
  ['う', 'ら'],
  ['つ', 'し'],
  ['ふ', 'ぶ', 'ぷ'],
  ['か', 'が'],
];
const KATA_GROUPS: string[][] = [
  ['シ', 'ツ'],
  ['ソ', 'ン'],
  ['ク', 'ケ', 'タ'],
  ['ウ', 'ワ', 'フ'],
  ['ヌ', 'ス'],
  ['コ', 'ユ'],
  ['ア', 'マ'],
  ['チ', 'テ'],
];

/** Up to `n` distractor kana (hiragana forms) for `hira`: known confusables first, then same-row neighbours, then others. */
export function distractors(hira: string, script: Script, n: number, pool: string[]): string[] {
  const groups = script === 'hiragana' ? CONFUSABLE_GROUPS : KATA_GROUPS.map((g) => g.map(toHiragana));
  const target = hira;
  const out: string[] = [];
  const add = (h: string) => h !== target && pool.includes(h) && !out.includes(h) && out.push(h);
  for (const g of groups) if (g.includes(target)) g.forEach(add);
  const row = ROWS.find((r) => r.chars.some((x) => x.hira === target));
  row?.chars.forEach((x) => add(x.hira));
  for (const h of pool) {
    if (out.length >= n) break;
    add(h);
  }
  return out.slice(0, n);
}
