/**
 * Minimal pairs differing in vowel length or a geminate consonant, for the mora trainer.
 * Original selection; readings and meanings are standard vocabulary. reviewStatus: unreviewed.
 */
export interface MoraPair {
  id: string;
  short: { kana: string; gloss: string };
  long: { kana: string; gloss: string };
  kind: 'long vowel' | 'geminate';
}
export const MORA_PAIRS: MoraPair[] = [
  {
    id: 'oba',
    short: { kana: 'おばさん', gloss: 'aunt' },
    long: { kana: 'おばあさん', gloss: 'grandmother' },
    kind: 'long vowel',
  },
  {
    id: 'oji',
    short: { kana: 'おじさん', gloss: 'uncle' },
    long: { kana: 'おじいさん', gloss: 'grandfather' },
    kind: 'long vowel',
  },
  {
    id: 'biru',
    short: { kana: 'ビル', gloss: 'building' },
    long: { kana: 'ビール', gloss: 'beer' },
    kind: 'long vowel',
  },
  {
    id: 'yuki',
    short: { kana: 'ゆき', gloss: 'snow' },
    long: { kana: 'ゆうき', gloss: 'courage' },
    kind: 'long vowel',
  },
  {
    id: 'kite',
    short: { kana: 'きて', gloss: 'come (te-form)' },
    long: { kana: 'きって', gloss: 'postage stamp' },
    kind: 'geminate',
  },
  { id: 'saka', short: { kana: 'さか', gloss: 'slope' }, long: { kana: 'さっか', gloss: 'writer' }, kind: 'geminate' },
];
