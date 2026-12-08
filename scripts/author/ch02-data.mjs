// Chapter 2 (Discovering Tokyo), first slice: D201 to D203. Original content (LIC-ORIGINAL), unreviewed by a native speaker.
export const META = {
  chapter: 'CH02',
  stage: 'S1',
  level: 'N5',
  packId: 'ch02-tokyo',
  version: '0.1.0',
  title: 'Chapter 2: Discovering Tokyo (D201 to D218)',
};
const ADJ_I = { pos: ['adjective-i'] };
const ADJ_NA = { pos: ['adjective-na'] };

import { VOCAB2, SENT2, GRAMMAR2 } from './ch02b-data.mjs';
import { VOCAB3 } from './ch02c-data.mjs';

const VOCAB1 = {
  D201: [
    ['yoyaku', '予約', 'よやく', 'reservation', 'hotel'],
    ['heya', '部屋', 'へや', 'room', 'hotel'],
    ['kagi', '鍵', 'かぎ', 'key', 'hotel'],
    ['choushoku', '朝食', 'ちょうしょく', 'breakfast', 'hotel'],
    ['ji', '時', 'じ', "o'clock", 'time', { override: ['とき', 'alone 時 is とき; after a number it is じ'] }],
    ['kai', '階', 'かい', 'floor (of a building)', 'hotel'],
    ['uketsuke', '受付', 'うけつけ', 'reception desk', 'hotel'],
    ['taoru', 'タオル', 'タオル', 'towel', 'hotel'],
    ['erebeetaa', 'エレベーター', 'エレベーター', 'elevator', 'hotel'],
    ['robii', 'ロビー', 'ロビー', 'lobby', 'hotel'],
    ['chekkuin', 'チェックイン', 'チェックイン', 'check-in', 'hotel'],
  ],
  D202: [
    ['onigiri', 'おにぎり', 'おにぎり', 'rice ball', 'food'],
    ['obentou', 'お弁当', 'おべんとう', 'boxed meal', 'food'],
    ['omizu', 'お水', 'おみず', 'water', 'food'],
    ['ocha', 'お茶', 'おちゃ', 'tea', 'food'],
    ['fukuro', '袋', 'ふくろ', 'bag (plastic)', 'shop'],
    ['mise', '店', 'みせ', 'shop', 'shop'],
    ['ko', '個', 'こ', 'counter for small items', 'counter'],
    ['daijoubu', '大丈夫', 'だいじょうぶ', 'fine; no thank you', 'shop', ADJ_NA],
    ['ookii', '大きい', 'おおきい', 'big', 'adjective', ADJ_I],
    ['tsumetai', '冷たい', 'つめたい', 'cold (to touch)', 'adjective', ADJ_I],
    ['yasui', '安い', 'やすい', 'cheap', 'adjective', ADJ_I],
    ['benri', '便利', 'べんり', 'convenient', 'adjective', ADJ_NA],
  ],
  D203: [
    ['sen2', '線', 'せん', 'line (railway)', 'station'],
    ['norikae', '乗り換え', 'のりかえ', 'transfer', 'station'],
    ['kaisatsu', '改札', 'かいさつ', 'ticket gate', 'station'],
    ['higashiguchi', '東口', 'ひがしぐち', 'east exit', 'station'],
    ['nishiguchi', '西口', 'にしぐち', 'west exit', 'station'],
    ['minamiguchi', '南口', 'みなみぐち', 'south exit', 'station'],
    ['kaidan', '階段', 'かいだん', 'stairs', 'station'],
    ['ekiin', '駅員', 'えきいん', 'station staff', 'station'],
    ['shibuya', '渋谷', 'しぶや', 'Shibuya', 'station'],
    [
      'yamanote',
      '山手線',
      'やまのてせん',
      'Yamanote Line',
      'station',
      { override: ['やまてせん', 'IPAdic drops the の; the line is やまのてせん'] },
    ],
  ],
};

const SENT1 = {
  'G5-24-1': [
    'チェックインしてから、部屋へいきます。',
    'チェックインしてから、へやへいきます。',
    'polite',
    'After checking in, I go to the room.',
  ],
  'G5-24-2': [
    '朝食のあとで、鍵をかえします。',
    'ちょうしょくのあとで、かぎをかえします。',
    'polite',
    'After breakfast, I return the key.',
  ],
  'G5-30-1': ['ロビーにひとがいます。', 'ロビーにひとがいます。', 'polite', 'There is a person in the lobby.'],
  'G5-30-2': ['部屋にタオルがありません。', 'へやにタオルがありません。', 'polite', 'There is no towel in the room.'],
  'G5-09-1': ['このおにぎりは大きいです。', 'このおにぎりはおおきいです。', 'polite', 'This rice ball is big.'],
  'G5-09-2': ['このお茶は冷たくありません。', 'このおちゃはつめたくありません。', 'polite', 'This tea is not cold.'],
  'G5-10-1': ['この店は便利です。', 'このみせはべんりです。', 'polite', 'This shop is convenient.'],
  'G5-10-2': [
    'この店はきれいではありません。',
    'このみせはきれいではありません。',
    'polite',
    'This shop is not clean.',
  ],
  'G5-14-1': ['おにぎりを二個ください。', 'おにぎりをにこください。', 'polite', 'Two rice balls, please.'],
  'G5-14-2': ['お水を一つください。', 'おみずをひとつください。', 'polite', 'One water, please.'],
  'G5-27-1': ['このお茶は安いですね。', 'このおちゃはやすいですね。', 'polite', "This tea is cheap, isn't it?"],
  'G5-27-2': ['この店は便利ですよ。', 'このみせはべんりですよ。', 'polite', 'This shop is convenient, you know.'],
  'G5-28-1': ['いらっしゃいませ。', 'いらっしゃいませ。', 'honorific', 'Welcome (said by shop staff).'],
  'G5-28-2': ['ありがとう。', 'ありがとう。', 'casual', 'Thanks (casual; with strangers use ありがとうございます).'],
  'G5-29-1': ['はい、お願いします。', 'はい、おねがいします。', 'polite', 'Yes, please.'],
  'G5-29-2': ['いいえ、大丈夫です。', 'いいえ、だいじょうぶです。', 'polite', 'No, thank you; I am fine.'],
  'G5-16-1': ['私はここでまっています。', 'わたしはここでまっています。', 'polite', 'I am waiting here.'],
  'G5-16-2': ['ドアがあいています。', 'ドアがあいています。', 'polite', 'The door is open.'],
  'G5-19-1': [
    'ホームでたべないでください。',
    'ホームでたべないでください。',
    'polite',
    'Please do not eat on the platform.',
  ],
  'G5-19-2': [
    'ドアにさわらないでください。',
    'ドアにさわらないでください。',
    'polite',
    'Please do not touch the door.',
  ],
};

// id -> [pattern, summary, note, firstScene, recycledIn, [clozeText, options, answerIdx, distractorNote, wrongFeedback]]
const GRAMMAR1 = {
  'G5-24': [
    'てから / あとで',
    'Says what comes first and what comes next.',
    'Verb て-form + から means "after doing". Noun の + あとで also means "after". まえに means "before".',
    'D201',
    ['D216'],
    [
      'チェックインして＿、部屋へいきます。(first check in, then go to the room)',
      ['から', 'まえに', 'あとで'],
      0,
      'まえに and あとで do not attach to the て-form.',
      'て-form + から: チェックインしてから。',
    ],
  ],
  'G5-30': [
    'います / あります',
    'います is for people and animals; あります is for things; ありません says none.',
    'ロビーにひとがいます (a person). 部屋にタオルがあります (a thing). The negative of あります is ありません.',
    'D201',
    ['D203'],
    [
      'ロビーにひとが＿。(There is a person in the lobby.)',
      ['います', 'あります', 'ありません'],
      0,
      'あります is for things, and ありません would say there is no one.',
      'ひと (a person) takes います.',
    ],
  ],
  'G5-09': [
    'い-adjectives',
    'Adjectives ending in い: です makes them polite; くありません is the negative.',
    '大きい → 大きいです (is big); 大きくありません (is not big). Drop い and add く before ありません.',
    'D202',
    ['D205', 'D210'],
    [
      'この店は＿です。(The shop is big.)',
      ['大きい', '便利', '大丈夫'],
      0,
      '便利 and 大丈夫 are な-type words and mean something else.',
      '大きい means big.',
    ],
  ],
  'G5-10': [
    'な-adjectives',
    'Describing words that take な before a noun and ではありません for "not".',
    '便利です (is convenient); 便利ではありません (is not). Before a noun: 便利な店.',
    'D202',
    ['D209'],
    [
      'この店はきれい＿ありません。(The shop is not clean.)',
      ['では', 'くは', 'に'],
      0,
      'くは belongs to い-adjectives; に is a different particle.',
      'な-adjectives use ではありません.',
    ],
  ],
  'G5-14': [
    'Counters',
    'Count things with a counter word after the number.',
    '個 counts small items: 二個 (two). The general-purpose つ series is 一つ, 二つ, …',
    'D202',
    ['D205', 'D210'],
    [
      'おにぎりを二＿ください。(two rice balls)',
      ['個', '日', '円'],
      0,
      '日 counts days and 円 is money.',
      '個 counts small items: 二個。',
    ],
  ],
  'G5-27': [
    'ね / よ',
    'Sentence-final particles: ね seeks agreement, よ tells something new.',
    'おいしいですね "it\'s delicious, isn\'t it?" versus おいしいですよ "it IS delicious, I tell you".',
    'D202',
    ['D218'],
    [
      'このお茶は安いです＿。(seeking agreement: "...isn\'t it?")',
      ['ね', 'よ', 'か'],
      0,
      'よ informs and か asks a question.',
      'ね asks the listener to agree.',
    ],
  ],
  'G5-28': [
    'いらっしゃいませ',
    'Shop and hotel staff use respectful set phrases; you reply plainly and politely.',
    'Staff say いらっしゃいませ (welcome). You do not repeat it. With strangers use ありがとうございます rather than casual ありがとう.',
    'D202',
    ['D308'],
    [
      'いらっしゃい＿。(the shop greeting)',
      ['ませ', 'ます', 'ました'],
      0,
      'ます and ました are other verb endings.',
      'The set phrase is いらっしゃいませ.',
    ],
  ],
  'G5-29': [
    'はい / いいえ, 大丈夫です',
    'Accepting, declining and offering politely.',
    'はい、お願いします accepts. いいえ、大丈夫です declines politely. 大丈夫 also means "fine".',
    'D202',
    ['D205'],
    [
      'いいえ、＿です。(No thank you.)',
      ['大丈夫', 'お願い', '現金'],
      0,
      'お願い asks for something and 現金 means cash.',
      'いいえ、大丈夫です declines politely.',
    ],
  ],
  'G5-16': [
    'ています',
    'Something is happening now, or is in a state.',
    'まっています = is waiting. あいています = is open. て-form + います.',
    'D203',
    ['D207'],
    [
      'ホームでまっ＿います。(I am waiting)',
      ['て', 'た', 'に'],
      0,
      'た and に do not link to います.',
      'て-form + います.',
    ],
  ],
  'G5-19': [
    'ないでください',
    'Politely asks someone not to do something.',
    'ない-form + でください. さわる → さわらないでください.',
    'D203',
    ['D207'],
    [
      'ドアにさわら＿でください。(Please do not touch the door.)',
      ['ない', 'ます', 'て'],
      0,
      'ます and て do not form the negative request.',
      'ない-form + でください.',
    ],
  ],
};

export const VOCAB = { ...VOCAB1, ...VOCAB2, ...VOCAB3 };
export const SENT = { ...SENT1, ...SENT2 };
export const GRAMMAR = { ...GRAMMAR1, ...GRAMMAR2 };
