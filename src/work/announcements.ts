/**
 * Announcement simulator content: short public-address style messages heard in stations, shops and airports.
 * Audio is the device's speech voice (there is no bundled recording and no crowd noise), so this trains
 * understanding of the content, not of real PA sound quality. Not yet reviewed by a native speaker.
 */
export interface AnnQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}
export interface Announcement {
  id: string;
  setting: 'Station' | 'Train' | 'Shop' | 'Airport' | 'Emergency';
  title: string;
  ja: string;
  reading: string;
  gist: string;
  keywords: { ja: string; reading: string; en: string }[];
  questions: AnnQuestion[];
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'platform-change',
    setting: 'Station',
    title: 'Platform change',
    ja: 'ご案内いたします。十時十五分発、東京行きは、三番線から五番線に変更になりました。ご注意ください。',
    reading:
      'ごあんないいたします。じゅうじじゅうごふんはつ、とうきょうゆきは、さんばんせんからごばんせんにへんこうになりました。ごちゅういください。',
    gist: 'The 10:15 train to Tokyo now leaves from platform 5, not platform 3.',
    keywords: [
      { ja: '発', reading: 'はつ', en: 'departing at (time + 発)' },
      { ja: '行き', reading: 'ゆき', en: 'bound for' },
      { ja: '番線', reading: 'ばんせん', en: 'platform number' },
      { ja: '変更', reading: 'へんこう', en: 'change' },
    ],
    questions: [
      {
        q: 'Which train is affected?',
        options: ['Leaving at 10:15 for Tokyo', 'Arriving at 10:15 from Tokyo', 'Leaving at 10:50 for Tokyo'],
        answer: 0,
        explain: '十時十五分発 is “departing 10:15” and 東京行き is “bound for Tokyo”.',
      },
      {
        q: 'Where should you go now?',
        options: ['Platform 3', 'Platform 5', 'The ticket gate'],
        answer: 1,
        explain: '三番線から五番線に: from platform 3 to platform 5. The place after に is the new one.',
      },
    ],
  },
  {
    id: 'delay',
    setting: 'Station',
    title: 'Train delay',
    ja: 'お知らせいたします。人身事故の影響で、山手線は運転を見合わせております。再開の見込みは立っておりません。',
    reading:
      'おしらせいたします。じんしんじこのえいきょうで、やまのてせんはうんてんをみあわせております。さいかいのみこみはたっておりません。',
    gist: 'The Yamanote Line is suspended because of an accident involving a person. No restart time is known.',
    keywords: [
      { ja: '運転を見合わせ', reading: 'うんてんをみあわせ', en: 'service suspended' },
      { ja: '再開', reading: 'さいかい', en: 'resumption' },
      { ja: '見込み', reading: 'みこみ', en: 'expectation, forecast' },
    ],
    questions: [
      {
        q: 'What is the state of the Yamanote Line?',
        options: ['Running with delays', 'Not running at the moment', 'Running on a different route'],
        answer: 1,
        explain: '運転を見合わせております means trains are held, not running.',
      },
      {
        q: 'When will it restart?',
        options: ['In about ten minutes', 'After one hour', 'Not known yet'],
        answer: 2,
        explain: '見込みは立っておりません: there is no forecast, so nobody knows yet.',
      },
    ],
  },
  {
    id: 'next-stop',
    setting: 'Train',
    title: 'Next stop',
    ja: 'まもなく、新宿、新宿です。お出口は右側です。JR線、地下鉄線はお乗り換えです。',
    reading:
      'まもなく、しんじゅく、しんじゅくです。おでぐちはみぎがわです。じぇいあーるせん、ちかてつせんはおのりかえです。',
    gist: 'Arriving at Shinjuku soon. Doors open on the right. Change here for JR and subway lines.',
    keywords: [
      { ja: 'まもなく', reading: 'まもなく', en: 'soon' },
      { ja: 'お出口', reading: 'おでぐち', en: 'exit, door' },
      { ja: '右側', reading: 'みぎがわ', en: 'right side' },
      { ja: '乗り換え', reading: 'のりかえ', en: 'transfer' },
    ],
    questions: [
      {
        q: 'Which side do the doors open on?',
        options: ['Left', 'Right', 'Both sides'],
        answer: 1,
        explain: 'お出口は右側です: the exit is on the right side.',
      },
      {
        q: 'What can you do at this station?',
        options: ['Change to JR and subway lines', 'Buy a Shinkansen ticket only', 'Nothing, it is the terminus'],
        answer: 0,
        explain: 'お乗り換えです announces that transfers to the named lines are available.',
      },
    ],
  },
  {
    id: 'shinkansen',
    setting: 'Station',
    title: 'Shinkansen arriving',
    ja: 'まもなく、二番線に、のぞみ二十一号、新大阪行きが参ります。黄色い線の内側までお下がりください。',
    reading:
      'まもなく、にばんせんに、のぞみにじゅういちごう、しんおおさかゆきがまいります。きいろいせんのうちがわまでおさがりください。',
    gist: 'Nozomi 21 for Shin-Osaka is arriving on platform 2. Step back behind the yellow line.',
    keywords: [
      { ja: '参ります', reading: 'まいります', en: 'will arrive (humble of 来る)' },
      { ja: '黄色い線', reading: 'きいろいせん', en: 'yellow line' },
      { ja: '内側', reading: 'うちがわ', en: 'inside' },
      { ja: 'お下がりください', reading: 'おさがりください', en: 'please step back' },
    ],
    questions: [
      {
        q: 'Which train is arriving, and where is it going?',
        options: ['Nozomi 21 for Shin-Osaka', 'Nozomi 12 for Shin-Osaka', 'Nozomi 21 for Tokyo'],
        answer: 0,
        explain: 'のぞみ二十一号 is “Nozomi number 21” and 新大阪行き is “bound for Shin-Osaka”.',
      },
      {
        q: 'What are you asked to do?',
        options: ['Board quickly', 'Stand behind the yellow line', 'Show your ticket'],
        answer: 1,
        explain: '黄色い線の内側までお下がりください: please step back to inside the yellow line.',
      },
    ],
  },
  {
    id: 'store-closing',
    setting: 'Shop',
    title: 'Store closing',
    ja: '本日は、ご来店いただき、まことにありがとうございました。まもなく閉店のお時間です。お会計はお済みでしょうか。',
    reading:
      'ほんじつは、ごらいてんいただき、まことにありがとうございました。まもなくへいてんのおじかんです。おかいけいはおすみでしょうか。',
    gist: 'Thank you for coming today. The shop is closing soon. Have you finished paying?',
    keywords: [
      { ja: '本日', reading: 'ほんじつ', en: 'today (formal)' },
      { ja: '閉店', reading: 'へいてん', en: 'closing time' },
      { ja: 'お会計', reading: 'おかいけい', en: 'paying the bill' },
      { ja: 'お済み', reading: 'おすみ', en: 'finished' },
    ],
    questions: [
      {
        q: 'What is happening?',
        options: ['The shop is about to close', 'A sale is starting', 'The shop is moving'],
        answer: 0,
        explain: 'まもなく閉店のお時間です: it is nearly closing time.',
      },
      {
        q: 'What are customers asked?',
        options: ['Whether they have paid', 'Whether they want a bag', 'Whether they need help finding something'],
        answer: 0,
        explain: 'お会計はお済みでしょうか asks politely whether payment is done.',
      },
    ],
  },
  {
    id: 'boarding',
    setting: 'Airport',
    title: 'Boarding call',
    ja: 'お待たせいたしました。札幌行き、二百十五便は、ただいまより、ご搭乗の受け付けを始めます。ゲートは十二番です。',
    reading:
      'おまたせいたしました。さっぽろゆき、にひゃくじゅうごびんは、ただいまより、ごとうじょうのうけつけをはじめます。げーとはじゅうにばんです。',
    gist: 'Flight 215 to Sapporo is now starting boarding at gate 12.',
    keywords: [
      { ja: '便', reading: 'びん', en: 'flight number counter' },
      { ja: '搭乗', reading: 'とうじょう', en: 'boarding' },
      { ja: 'ただいまより', reading: 'ただいまより', en: 'from now' },
      { ja: '受け付け', reading: 'うけつけ', en: 'reception, check-in' },
    ],
    questions: [
      {
        q: 'Which flight is boarding?',
        options: ['Flight 215 to Sapporo', 'Flight 125 to Sapporo', 'Flight 215 to Osaka'],
        answer: 0,
        explain: '札幌行き、二百十五便: bound for Sapporo, flight 215.',
      },
      {
        q: 'Which gate?',
        options: ['Gate 2', 'Gate 12', 'Gate 20'],
        answer: 1,
        explain: 'ゲートは十二番です: gate number 12.',
      },
    ],
  },
  {
    id: 'earthquake',
    setting: 'Emergency',
    title: 'Earthquake warning',
    ja: '緊急地震速報です。強い揺れに警戒してください。頭を守り、安全な場所に移動してください。',
    reading:
      'きんきゅうじしんそくほうです。つよいゆれにけいかいしてください。あたまをまもり、あんぜんなばしょにいどうしてください。',
    gist: 'Earthquake early warning: expect strong shaking, protect your head and move somewhere safe.',
    keywords: [
      { ja: '緊急地震速報', reading: 'きんきゅうじしんそくほう', en: 'earthquake early warning' },
      { ja: '揺れ', reading: 'ゆれ', en: 'shaking' },
      { ja: '警戒', reading: 'けいかい', en: 'be on guard' },
      { ja: '守り', reading: 'まもり', en: 'protect' },
    ],
    questions: [
      {
        q: 'What kind of message is this?',
        options: ['A weather forecast', 'An earthquake early warning', 'A fire drill schedule'],
        answer: 1,
        explain: '緊急地震速報 is the earthquake early warning.',
      },
      {
        q: 'What should you do?',
        options: [
          'Protect your head and move to a safe place',
          'Run outside straight away',
          'Wait for another announcement',
        ],
        answer: 0,
        explain: '頭を守り、安全な場所に移動してください.',
      },
    ],
  },
  {
    id: 'door-close',
    setting: 'Train',
    title: 'Doors closing',
    ja: 'ドアが閉まります。ご注意ください。駆け込み乗車はおやめください。',
    reading: 'どあがしまります。ごちゅういください。かけこみじょうしゃはおやめください。',
    gist: 'The doors are closing. Please do not rush to board at the last moment.',
    keywords: [
      { ja: '閉まります', reading: 'しまります', en: 'close (by themselves)' },
      { ja: '駆け込み乗車', reading: 'かけこみじょうしゃ', en: 'rushing onto a train as it leaves' },
      { ja: 'おやめください', reading: 'おやめください', en: 'please stop / refrain' },
    ],
    questions: [
      {
        q: 'What is the train about to do?',
        options: ['Open its doors', 'Close its doors', 'Change platform'],
        answer: 1,
        explain: 'ドアが閉まります: the doors close.',
      },
      {
        q: 'What are you asked not to do?',
        options: ['Rush on at the last moment', 'Talk loudly', 'Sit down'],
        answer: 0,
        explain: '駆け込み乗車はおやめください: please do not rush aboard as doors close.',
      },
    ],
  },
];
