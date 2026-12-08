/** Word pairs that differ in one sound feature (vowel length, double consonant, voicing, ん). Original list. */
export interface Pair {
  a: [string, string];
  b: [string, string];
  feature: string;
}
export const PAIRS: Pair[] = [
  { a: ['おばさん', 'aunt'], b: ['おばあさん', 'grandmother'], feature: 'long vowel' },
  { a: ['おじさん', 'uncle'], b: ['おじいさん', 'grandfather'], feature: 'long vowel' },
  { a: ['ゆき', 'snow'], b: ['ゆうき', 'courage'], feature: 'long vowel' },
  { a: ['ここ', 'here'], b: ['こうこう', 'high school'], feature: 'long vowel' },
  { a: ['ビル', 'building'], b: ['ビール', 'beer'], feature: 'long vowel' },
  { a: ['おと', 'sound'], b: ['おっと', 'husband'], feature: 'double consonant' },
  { a: ['さか', 'slope'], b: ['さっか', 'writer'], feature: 'double consonant' },
  { a: ['きて', 'come (and)'], b: ['きって', 'stamp'], feature: 'double consonant' },
  { a: ['つき', 'moon'], b: ['つぎ', 'next'], feature: 'voicing' },
  { a: ['はし', 'bridge'], b: ['はじ', 'shame'], feature: 'voicing' },
  { a: ['かじ', 'fire'], b: ['かんじ', 'kanji'], feature: 'ん' },
  { a: ['ほし', 'star'], b: ['ほんし', 'head office'], feature: 'ん' },
];
