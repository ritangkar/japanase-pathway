// Scene data for Chapter 2 (D201 to D203). Format as in ch01-scenes.mjs.
import { SCENES2 } from './ch02b-scenes.mjs';
import { SCENES3 } from './ch02c-scenes.mjs';

const SCENES1 = {
  D201: {
    title: 'Hotel check-in (Shinjuku)',
    image: ['img:d201-hotel', 'A hotel lobby with a reception desk, an elevator and a key on the counter.'],
    scene: [
      ['受付', '#364fc7'],
      ['鍵', '#e8590c'],
      ['エレベーター', '#2b8a3e'],
    ],
    narration: 'You arrive at the hotel in Shinjuku. The receptionist is ready for your name.',
    hotspots: [
      ['uketsuke', 25, 30],
      ['kagi', 55, 60],
      ['erebeetaa', 78, 35],
      ['robii', 45, 12],
    ],
    objectives: ['Give your name for a reservation', 'Understand breakfast times', 'Say what is or is not in the room'],
    listen: [
      ['朝食は八時から十時までです。', 'ちょうしょくははちじからじゅうじまでです。', 'Breakfast is from eight to ten.'],
      ['お部屋は二階です。', 'おへやはにかいです。', 'Your room is on the second floor.'],
    ],
    dlg: [
      ['s', 'ご予約のお名前をお願いします。', 'ごよやくのおなまえをおねがいします。'],
      [
        'p',
        ['タナカです。', 'タナカです。'],
        ['タナカだ。', 'タナカだ。', 'casual'],
        'The receptionist finds your reservation.',
        'Plain "だ" is too blunt for a hotel desk.',
      ],
      ['s', 'はい、おまちしております。', 'はい、おまちしております。', 'humble'],
      ['s', '朝食は八時から十時までです。', 'ちょうしょくははちじからじゅうじまでです。'],
      [
        'p',
        ['ありがとうございます。', 'ありがとうございます。'],
        ['さようなら。', 'さようなら。', 'neutral'],
        'The receptionist hands over the key.',
        'You are not leaving yet; thank the receptionist first.',
      ],
      ['s', 'お部屋は二階です。どうぞ。', 'おへやはにかいです。どうぞ。'],
    ],
    situations: [
      ['The receptionist asks for your name for the reservation. Which reply is polite enough?', 1, 'vocab:yoyaku'],
    ],
    required: [
      'vocab:yoyaku',
      'vocab:heya',
      'vocab:kagi',
      'vocab:choushoku',
      'vocab:ji',
      'vocab:kai',
      'vocab:uketsuke',
      'grammar:G5-24',
      'grammar:G5-30',
    ],
  },
  D202: {
    title: 'Convenience store',
    image: ['img:d202-konbini', 'A convenience store shelf with rice balls, bottled tea and water, and a register.'],
    scene: [
      ['おにぎり', '#c92a2a'],
      ['お茶', '#2b8a3e'],
      ['お水', '#1971c2'],
    ],
    narration: 'A convenience store near the hotel. You pick up something to eat.',
    hotspots: [
      ['onigiri', 25, 40],
      ['obentou', 50, 25],
      ['ocha', 70, 55],
      ['fukuro', 45, 70],
    ],
    objectives: ["Answer a clerk's questions about a bag and heating", 'Say how many you want', 'Pay by cash or card'],
    listen: [
      ['いらっしゃいませ。袋はいりますか。', 'いらっしゃいませ。ふくろはいりますか。', 'Welcome. Do you need a bag?'],
      ['お弁当はあたためますか。', 'おべんとうはあたためますか。', 'Shall I heat the boxed meal?'],
    ],
    dlg: [
      ['s', 'いらっしゃいませ。袋はいりますか。', 'いらっしゃいませ。ふくろはいりますか。', 'honorific'],
      [
        'p',
        ['はい、お願いします。', 'はい、おねがいします。'],
        ['いらない。', 'いらない。', 'casual'],
        'The clerk puts your food in a bag.',
        'Plain "いらない" is rude to a clerk.',
      ],
      ['s', 'お弁当はあたためますか。', 'おべんとうはあたためますか。'],
      [
        'p',
        ['はい、お願いします。', 'はい、おねがいします。'],
        ['さようなら。', 'さようなら。', 'neutral'],
        'The clerk heats the meal.',
        'The clerk waits for a yes or no.',
      ],
      ['s', 'カードですか、現金ですか。', 'カードですか、げんきんですか。'],
      [
        'p',
        ['現金です。', 'げんきんです。'],
        ['はい。', 'はい。', 'polite'],
        'The clerk takes your cash.',
        'The clerk asked "card or cash?": answer with one of them.',
      ],
      ['s', 'ありがとうございます。', 'ありがとうございます。'],
    ],
    situations: [['The clerk offers a bag. You do not need one. What do you say?', 1, 'vocab:daijoubu']],
    required: [
      'vocab:onigiri',
      'vocab:obentou',
      'vocab:omizu',
      'vocab:ocha',
      'vocab:fukuro',
      'vocab:ko',
      'vocab:daijoubu',
      'grammar:G5-09',
      'grammar:G5-14',
      'grammar:G5-29',
    ],
  },
  D203: {
    title: 'Shinjuku Station',
    image: [
      'img:d203-station',
      'A station concourse with a line board, stairs and signs for the east, west and south exits.',
    ],
    scene: [
      ['東口', '#c92a2a'],
      ['西口', '#1971c2'],
      ['南口', '#2b8a3e'],
    ],
    narration: 'Shinjuku Station is huge. Read the boards and ask the station staff.',
    hotspots: [
      ['higashiguchi', 20, 30],
      ['nishiguchi', 50, 25],
      ['minamiguchi', 78, 35],
      ['kaisatsu', 45, 65],
    ],
    objectives: ['Read exit and line signs', 'Ask which line goes to a place', 'Understand a platform announcement'],
    listen: [
      ['山手線は三番線です。', 'やまのてせんはさんばんせんです。', 'The Yamanote Line is platform three.'],
      ['ドアにさわらないでください。', 'ドアにさわらないでください。', 'Please do not touch the door.'],
    ],
    dlg: [
      [
        'p',
        ['すみません、渋谷はどの線ですか。', 'すみません、しぶやはどのせんですか。'],
        ['渋谷？', 'しぶや？', 'casual'],
        'The station staff member answers.',
        'A single word does not ask a question politely.',
      ],
      ['s', '山手線です。三番線です。', 'やまのてせんです。さんばんせんです。'],
      [
        'p',
        ['ありがとうございます。', 'ありがとうございます。'],
        ['いいえ。', 'いいえ。', 'polite'],
        'The staff member nods.',
        'いいえ means no; it does not thank anyone.',
      ],
      ['s', 'どういたしまして。', 'どういたしまして。'],
    ],
    situations: [
      ['You need to find the Yamanote Line to Shibuya. What do you ask the station staff?', 0, 'vocab:yamanote'],
    ],
    required: [
      'vocab:sen2',
      'vocab:norikae',
      'vocab:kaisatsu',
      'vocab:higashiguchi',
      'vocab:nishiguchi',
      'vocab:ekiin',
      'vocab:shibuya',
      'grammar:G5-16',
      'grammar:G5-19',
    ],
  },
};

export const SCENES = { ...SCENES1, ...SCENES2, ...SCENES3 };
