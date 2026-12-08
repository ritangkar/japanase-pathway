// Scene data for D501 to D513. Format as in ch01-scenes.mjs. Original content, unreviewed by a native speaker.
const mk = (title, image, scene, narration, hs, objectives, listen, dlg, situations, required) => ({
  title,
  image,
  scene,
  narration,
  hotspots: hs.map((v, i) => [v, [25, 55, 75, 45][i], [30, 30, 55, 70][i]]),
  objectives,
  listen,
  dlg,
  situations,
  required: required.map((r) => `vocab:${r}`),
});
const P = (right, wrong, ok, bad) => ['p', right, wrong, ok, bad];
const R = (ja, re) => [ja, re];
const W = (ja, re, reg = 'casual') => [ja, re, reg];

export const SCENES = {
  D501: mk(
    'Language school',
    ['img:d501-school', 'A classroom with a whiteboard, desks and a teacher greeting a new student.'],
    [
      ['学校', '#364fc7'],
      ['宿題', '#e8590c'],
      ['授業', '#2b8a3e'],
    ],
    'Your teacher, Haruka, explains the rules of the school.',
    ['gakkou', 'sensei', 'shukudai', 'kyoushitsu'],
    ['Introduce yourself', 'Say you have just handed in homework', 'Hear a rule with ことになっている'],
    [
      [
        'この学校では、授業の前に自己紹介をすることになっています。',
        'このがっこうでは、じゅぎょうのまえにじこしょうかいをすることになっています。',
        'At this school you introduce yourself before class.',
      ],
      ['遅刻しないように、してくださいね。', 'ちこくしないように、してくださいね。', 'Please try not to be late.'],
    ],
    [
      [
        's',
        'ようこそ。この学校では、授業の前に自己紹介をすることになっています。',
        'ようこそ。このがっこうでは、じゅぎょうのまえにじこしょうかいをすることになっています。',
      ],
      P(
        R('はい、わかりました。自己紹介をします。', 'はい、わかりました。じこしょうかいをします。'),
        W('めんどう。', 'めんどう。'),
        'You stand up and introduce yourself.',
        'That is rude to a teacher.',
      ),
      ['s', '宿題はもう出しましたか。', 'しゅくだいはもうだしましたか。'],
      P(
        R('はい、いま出したところです。', 'はい、いまだしたところです。'),
        W('まだ。', 'まだ。'),
        'The teacher nods.',
        'A one-word plain answer is too casual.',
      ),
      ['s', '遅刻しないように、してくださいね。', 'ちこくしないように、してくださいね。'],
    ],
    [
      ['The teacher asks if you handed in your homework. You just did. What do you say?', 3, 'vocab:shukudai'],
      ['The teacher says you introduce yourself before class. What do you say?', 1, 'vocab:jikoshoukai'],
    ],
    ['gakkou', 'sensei', 'shukudai', 'jugyou', 'kyoushitsu', 'jikoshoukai', 'chikoku'],
  ),
  D502: mk(
    'Real estate agency',
    ['img:d502-fudousan', 'A real estate counter with a list of rooms, rents and deposits.'],
    [
      ['不動産', '#364fc7'],
      ['家賃', '#c92a2a'],
      ['契約', '#2b8a3e'],
    ],
    'You look for a room to rent.',
    ['fudousan', 'yachin', 'shikikin', 'keiyaku'],
    ['State your requirements', 'Ask about deposits', 'Hear わけではない'],
    [
      ['家賃は八万円です。', 'やちんははちまんえんです。', 'The rent is 80,000 yen.'],
      ['敷金と礼金がかかります。', 'しききんとれいきんがかかります。', 'A deposit and key money are charged.'],
    ],
    [
      ['s', 'いらっしゃいませ。どんな部屋をさがしていますか。', 'いらっしゃいませ。どんなへやをさがしていますか。'],
      P(
        R('駅のちかくで、家賃が安い部屋をお願いします。', 'えきのちかくで、やちんがやすいへやをおねがいします。'),
        W('安いの！', 'やすいの！'),
        'The agent opens a list.',
        'That does not say what you want.',
      ),
      [
        's',
        'この部屋は、家賃は八万円ですが、敷金と礼金がかかります。',
        'このへやは、やちんははちまんえんですが、しききんとれいきんがかかります。',
      ],
      P(
        R('敷金と礼金は、いくらですか。', 'しききんとれいきんは、いくらですか。'),
        W('高い！', 'たかい！'),
        'The agent checks the figures.',
        'Shouting "expensive" does not ask anything.',
      ),
      [
        's',
        '家賃とおなじです。契約のまえに、よくよんでください。',
        'やちんとおなじです。けいやくのまえに、よくよんでください。',
      ],
    ],
    [
      ['You want a cheap room near a station. What do you say?', 1, 'vocab:yachin'],
      ['The agent mentions deposit and key money. What do you ask?', 3, 'vocab:shikikin'],
    ],
    ['fudousan', 'yachin', 'shikikin', 'reikin', 'keiyaku', 'jouken'],
  ),
  D503: mk(
    'Ward office',
    ['img:d503-kuyakusho', 'A ward office hall with a queue-ticket machine and numbered service windows.'],
    [
      ['区役所', '#364fc7'],
      ['番号札', '#e8590c'],
      ['窓口', '#2b8a3e'],
    ],
    'You register as a resident and apply for insurance.',
    ['kuyakusho', 'juumin', 'bangoufuda', 'madoguchi'],
    ['Say you came to register', 'Understand the order of steps', 'Hear た上で and てからでないと'],
    [
      [
        '書類をかいた上で、出してください。',
        'しょるいをかいたうえで、だしてください。',
        'Fill in the form and then hand it in.',
      ],
      [
        '住民登録をしてからでないと、保険はつかえません。',
        'じゅうみんとうろくをしてからでないと、ほけんはつかえません。',
        'Insurance is unavailable until you register.',
      ],
    ],
    [
      [
        's',
        'こんにちは。住民登録について、おはなしします。',
        'こんにちは。じゅうみんとうろくについて、おはなしします。',
      ],
      P(
        R(
          'はい、お願いします。在留カードをもってきました。',
          'はい、おねがいします。ざいりゅうカードをもってきました。',
        ),
        W('いや。', 'いや。'),
        'The clerk begins to explain.',
        'That is rude to a clerk.',
      ),
      ['s', '書類をかいた上で、この窓口に出してください。', 'しょるいをかいたうえで、このまどぐちにだしてください。'],
      P(
        R('わかりました。書類は、ここでかいてもいいですか。', 'わかりました。しょるいは、ここでかいてもいいですか。'),
        W('わかった。', 'わかった。'),
        'The clerk hands you a pen.',
        'Plain speech is too casual here.',
      ),
      [
        's',
        '保険は、住民登録をしてからでないと、もうしこめません。',
        'ほけんは、じゅうみんとうろくをしてからでないと、もうしこめません。',
      ],
    ],
    [
      [
        'The clerk says they will explain registration. You brought your residence card. What do you say?',
        1,
        'vocab:zairyuu',
      ],
      ['The clerk tells you to fill in the form first. You want to ask where. What do you say?', 3, 'vocab:shorui'],
    ],
    ['kuyakusho', 'juumin', 'hoken', 'bangoufuda', 'shorui', 'zairyuu', 'madoguchi'],
  ),
  D504: mk(
    'Clinic',
    ['img:d504-byouin', 'A clinic reception desk with an insurance card and a thermometer.'],
    [
      ['病院', '#364fc7'],
      ['熱', '#c92a2a'],
      ['薬', '#2b8a3e'],
    ],
    'You have a fever and visit a clinic.',
    ['byouin', 'netsu', 'itai', 'kusuri'],
    ['Describe a fever and headache', 'Say you came without eating', 'Hear しかない and に違いない'],
    [
      [
        '薬をのんで、休むしかありませんね。',
        'くすりをのんで、やすむしかありませんね。',
        'Taking medicine and resting is the only thing to do.',
      ],
      ['保険証をお願いします。', 'ほけんしょうをおねがいします。', 'Your insurance card, please.'],
    ],
    [
      ['s', 'どうしましたか。', 'どうしましたか。'],
      P(
        R('熱があって、頭が痛いです。', 'ねつがあって、あたまがいたいです。'),
        W('病気！', 'びょうき！'),
        'The doctor starts the examination.',
        'One word does not describe the symptoms.',
      ),
      ['s', 'きょうは、ごはんを食べないで、きましたか。', 'きょうは、ごはんをたべないで、きましたか。'],
      P(
        R('はい、たべずに、きました。', 'はい、たべずに、きました。'),
        W('わからない。', 'わからない。'),
        'The doctor notes it.',
        'That does not answer the question.',
      ),
      ['s', '薬をのんで、休むしかありませんね。', 'くすりをのんで、やすむしかありませんね。'],
    ],
    [
      ['The doctor asks what is wrong. You have a fever and a headache. What do you say?', 1, 'vocab:netsu'],
      ['The doctor asks if you ate. You came without eating. What do you say?', 3, 'vocab:shinsatsu'],
    ],
    ['byouin', 'netsu', 'atama', 'itai', 'kusuri', 'hokenshou', 'shinsatsu'],
  ),
  D505: mk(
    'Pharmacy',
    ['img:d505-yakkyoku', 'A pharmacy counter with a prescription slip and medicine bags.'],
    [
      ['薬局', '#2b8a3e'],
      ['処方箋', '#364fc7'],
      ['副作用', '#c92a2a'],
    ],
    'You pick up medicine with a prescription.',
    ['yakkyoku', 'shohousen', 'nomu', 'fukusayou'],
    ['Hand over a prescription', 'Ask about side effects', 'Understand dosing times'],
    [
      ['食後に飲んでください。', 'しょくごにのんでください。', 'Please take it after meals.'],
      ['眠くなるかもしれません。', 'ねむくなるかもしれません。', 'It may make you sleepy.'],
    ],
    [
      ['s', 'いらっしゃいませ。処方箋をお願いします。', 'いらっしゃいませ。しょほうせんをおねがいします。'],
      P(
        R('はい、お願いします。', 'はい、おねがいします。'),
        W('これ！', 'これ！'),
        'The pharmacist takes the slip.',
        'A shout is not polite.',
      ),
      ['s', 'まいにち、食後に飲んでください。', 'まいにち、しょくごにのんでください。'],
      P(
        R('はい。副作用は、ありますか。', 'はい。ふくさようは、ありますか。'),
        W('いや！', 'いや！'),
        'The pharmacist explains.',
        'That is rude.',
      ),
      ['s', '眠くなるかもしれません。おだいじに。', 'ねむくなるかもしれません。おだいじに。'],
    ],
    [
      ['The pharmacist asks for the prescription. What do you say?', 1, 'vocab:shohousen'],
      [
        'The pharmacist tells you when to take the medicine. You want to ask about side effects. What do you say?',
        3,
        'vocab:fukusayou',
      ],
    ],
    ['yakkyoku', 'shohousen', 'nomu', 'shokugo', 'fukusayou', 'nemui'],
  ),
  D506: mk(
    'Bank and post office',
    ['img:d506-ginkou', 'A bank counter with a passbook, a form and a fee notice.'],
    [
      ['銀行', '#364fc7'],
      ['口座', '#2b8a3e'],
      ['手数料', '#c92a2a'],
    ],
    'You open an account at a bank.',
    ['ginkou', 'kouza', 'tsuuchou', 'tesuuryou'],
    ['Say you want an account', 'Ask about fees', 'Hear counts such as twice and double'],
    [
      ['手数料は二百円です。', 'てすうりょうはにひゃくえんです。', 'The fee is 200 yen.'],
      ['にかいめから、にばいになります。', 'にかいめから、にばいになります。', 'From the second time, it doubles.'],
    ],
    [
      ['s', 'いらっしゃいませ。ご用件をどうぞ。', 'いらっしゃいませ。ごようけんをどうぞ。'],
      P(
        R('口座をつくりたいです。', 'こうざをつくりたいです。'),
        W('口座！', 'こうざ！'),
        'The clerk brings the forms.',
        'A single word is not a polite request.',
      ),
      ['s', '手数料は二百円です。', 'てすうりょうはにひゃくえんです。'],
      P(
        R('わかりました。通帳はいつ届きますか。', 'わかりました。つうちょうはいつとどきますか。'),
        W('たかい！', 'たかい！'),
        'The clerk explains the delivery.',
        'That is rude about the fee.',
      ),
      ['s', 'いっしゅうかんぐらいで、おとどけします。', 'いっしゅうかんぐらいで、おとどけします。'],
    ],
    [
      ['You want to open an account. What do you say?', 1, 'vocab:kouza'],
      ['The clerk states the fee. You want to know when the passbook arrives. What do you say?', 3, 'vocab:todoku'],
    ],
    ['ginkou', 'kouza', 'tsuuchou', 'yuubinkyoku', 'tesuuryou', 'todoku'],
  ),
  D507: mk(
    'Phone calls and reservations',
    ['img:d507-denwa', 'A person on the phone writing down an appointment time.'],
    [
      ['電話', '#364fc7'],
      ['確認', '#2b8a3e'],
      ['番号', '#e8590c'],
    ],
    'You phone a clinic to book an appointment.',
    ['denwa', 'bangou', 'kakunin', 'tantou'],
    ['Ask for an appointment by phone', 'Give your name humbly', 'Hear させていただく'],
    [
      ['ご確認させていただきます。', 'ごかくにんさせていただきます。', 'Allow me to confirm.'],
      ['お待ちしております。', 'おまちしております。', 'We will be waiting for you.'],
    ],
    [
      [
        's',
        'お電話ありがとうございます。やまだクリニックでございます。',
        'おでんわありがとうございます。やまだクリニックでございます。',
        'honorific',
      ],
      P(
        R('予約をお願いしたいのですが。', 'よやくをおねがいしたいのですが。'),
        W('予約！', 'よやく！'),
        'The receptionist takes your name.',
        'A single word on the phone is rude.',
      ),
      [
        's',
        'かしこまりました。お名前をお願いいたします。',
        'かしこまりました。おなまえをおねがいいたします。',
        'honorific',
      ],
      P(
        R('ブラウンともうします。よろしくお願いします。', 'ブラウンともうします。よろしくおねがいします。'),
        W('ブラウン。', 'ブラウン。'),
        'The receptionist writes it down.',
        'Just a name is too blunt.',
      ),
      [
        's',
        'ご確認させていただきます。あしたの十時でよろしいでしょうか。',
        'ごかくにんさせていただきます。あしたのじゅうじでよろしいでしょうか。',
        'honorific',
      ],
      P(
        R('はい、お願いします。', 'はい、おねがいします。'),
        W('うん。', 'うん。'),
        'The receptionist confirms.',
        'A grunt is too casual on the phone.',
      ),
      ['s', 'お待ちしております。', 'おまちしております。', 'honorific'],
    ],
    [
      ['You phone to book. What do you say first?', 1, 'vocab:denwa'],
      ['The clinic asks for your name. What do you say?', 3, 'vocab:tantou'],
    ],
    ['denwa', 'bangou', 'kakunin', 'tantou', 'orikaeshi', 'ukagau'],
  ),
  D508: mk(
    'Emergency and earthquake',
    ['img:d508-jishin', 'An evacuation drill with a green emergency-exit sign.'],
    [
      ['地震', '#c92a2a'],
      ['非常口', '#2b8a3e'],
      ['避難', '#364fc7'],
    ],
    'During a drill, an instructor tells you what to do in an earthquake.',
    ['jishin', 'hinan', 'hijouguchi', 'kaji'],
    ['Follow earthquake instructions', 'Say you will use the stairs', 'Recognise blunt orders'],
    [
      [
        '地震です。つくえのしたに入ってください。',
        'じしんです。つくえのしたにはいってください。',
        'It is an earthquake. Get under the desk.',
      ],
      ['にげろ！', 'にげろ！', 'Run! (blunt shout)'],
    ],
    [
      ['s', '地震です。つくえの下に入ってください。', 'じしんです。つくえのしたにはいってください。'],
      P(
        R('はい、つくえの下に入ります。', 'はい、つくえのしたにはいります。'),
        W('いや！', 'いや！'),
        'You get under the desk.',
        'Refusing in an emergency is dangerous.',
      ),
      [
        's',
        'ゆれがおさまったら、非常口から避難してください。',
        'ゆれがおさまったら、ひじょうぐちからひなんしてください。',
      ],
      P(
        R('わかりました。エレベーターはつかいません。', 'わかりました。エレベーターはつかいません。'),
        W('わからない。', 'わからない。'),
        'The instructor nods.',
        'You must understand the instruction.',
      ),
      [
        's',
        'ほんとうのときは、にげろ、というこえがきこえるかもしれません。',
        'ほんとうのときは、にげろ、というこえがきこえるかもしれません。',
      ],
    ],
    [
      ['An instructor says an earthquake has started. What do you do and say?', 1, 'vocab:jishin'],
      ['After the shaking stops, you are told to go to the emergency exit. What do you say?', 3, 'vocab:hijouguchi'],
    ],
    ['jishin', 'hinan', 'hijouguchi', 'kaji', 'kyuukyuusha', 'keisatsu'],
  ),
  D509: mk(
    'Making friends',
    ['img:d509-tomodachi', 'A home entrance where a host welcomes a guest in slippers.'],
    [
      ['友達', '#2b8a3e'],
      ['招待', '#c2255c'],
      ['楽しみ', '#e8590c'],
    ],
    'A friend invites you to their home.',
    ['tomodachi', 'shoutai', 'tanoshimi', 'iken'],
    ['Thank someone for an invitation', 'Respond modestly to a compliment', 'Accept an invitation with ぜひ'],
    [
      ['にほんごがなかなかじょうずですね。', 'にほんごがなかなかじょうずですね。', 'Your Japanese is quite good.'],
      ['ぜひ、あそびにきてください。', 'ぜひ、あそびにきてください。', 'Please do come and visit.'],
    ],
    [
      ['s', 'ようこそ。ぜひ、あがってください。', 'ようこそ。ぜひ、あがってください。'],
      P(
        R('おじゃまします。ご招待、ありがとうございます。', 'おじゃまします。ごしょうたい、ありがとうございます。'),
        W('どうも。', 'どうも。'),
        'You step inside.',
        'That is too brief for a host.',
      ),
      ['s', 'にほんごがなかなかじょうずですね。', 'にほんごがなかなかじょうずですね。'],
      P(
        R(
          'いいえ、まだまだです。ともだちがおしえてくれたおかげです。',
          'いいえ、まだまだです。ともだちがおしえてくれたおかげです。',
        ),
        W('そうだよ。', 'そうだよ。'),
        'Your friend smiles.',
        'Agreeing with praise like that is boastful.',
      ),
      ['s', 'こんどの週末、一緒に映画でもどうですか。', 'こんどのしゅうまつ、いっしょにえいがでもどうですか。'],
      P(
        R('楽しみです。ぜひ、いきたいです。', 'たのしみです。ぜひ、いきたいです。'),
        W('いきたくない。', 'いきたくない。'),
        'Your friend is pleased.',
        'A flat refusal is rude.',
      ),
      ['s', 'じゃあ、きまりですね。', 'じゃあ、きまりですね。'],
    ],
    [
      ['Your host welcomes you in. What do you say?', 1, 'vocab:shoutai'],
      ['A friend invites you to a film. You want to go. What do you say?', 5, 'vocab:tanoshimi'],
    ],
    ['tomodachi', 'iken', 'tanoshimi', 'zannen', 'shoutai', 'kansou'],
  ),
  D510: mk(
    'News Desk',
    ['img:d510-nyuusu', 'A news desk with a weather map showing a typhoon.'],
    [
      ['ニュース', '#364fc7'],
      ['台風', '#1971c2'],
      ['原因', '#e8590c'],
    ],
    'You discuss a news story about typhoons with a friend.',
    ['nyuusu', 'taifuu', 'genin', 'happyou'],
    ['Pass on news with によると', 'Compare this year with last year', 'Ask about a cause'],
    [
      [
        'ニュースによると、あしたは台風がくるらしいですね。',
        'ニュースによると、あしたはたいふうがくるらしいですね。',
        'According to the news, a typhoon seems to be coming tomorrow.',
      ],
      [
        'うみの水があたたかいことから、ふえているそうです。',
        'うみのみずがあたたかいことから、ふえているそうです。',
        'Because the sea is warm, they are said to be increasing.',
      ],
    ],
    [
      [
        's',
        'ニュースによると、あしたは台風がくるらしいですね。',
        'ニュースによると、あしたはたいふうがくるらしいですね。',
      ],
      P(
        R('そうですか。電車もとまるかもしれませんね。', 'そうですか。でんしゃもとまるかもしれませんね。'),
        W('うそ！', 'うそ！'),
        'Your friend nods.',
        'Shouting "lie!" at news is rude.',
      ),
      ['s', 'はい。きょねんに比べて、台風がふえています。', 'はい。きょねんにくらべて、たいふうがふえています。'],
      P(
        R('原因は、なんですか。', 'げんいんは、なんですか。'),
        W('なんで！', 'なんで！'),
        'Your friend explains.',
        'That is blunt.',
      ),
      [
        's',
        'うみの水があたたかいことから、ふえているそうです。',
        'うみのみずがあたたかいことから、ふえているそうです。',
      ],
    ],
    [
      ['A friend says a typhoon is coming tomorrow. What do you reply?', 1, 'vocab:taifuu'],
      ['A friend says typhoons have increased. You want to know why. What do you say?', 3, 'vocab:genin'],
    ],
    ['nyuusu', 'happyou', 'fueru', 'heru', 'taifuu', 'genin'],
  ),
  D511: mk(
    'Library and bookshop',
    ['img:d511-toshokan', 'A library counter with returned books and a newspaper rack.'],
    [
      ['図書館', '#364fc7'],
      ['新聞', '#868e96'],
      ['記事', '#2b8a3e'],
    ],
    'You return a book and read the paper.',
    ['toshokan', 'shinbun', 'kiji', 'kaesu'],
    ['Return a book', 'Ask to read the newspaper', 'Notice the written だ・である style'],
    [
      [
        'きょうの新聞は、あたらしい記事である。',
        'きょうのしんぶんは、あたらしいきじである。',
        'Today’s paper has a new article. (written style)',
      ],
      [
        '貸し出しのカウンターは、あちらです。',
        'かしだしのカウンターは、あちらです。',
        'The lending counter is over there.',
      ],
    ],
    [
      ['s', 'いらっしゃいませ。', 'いらっしゃいませ。'],
      P(
        R(
          '本を返しにきました。ついでに、新聞も見てもいいですか。',
          'ほんをかえしにきました。ついでに、しんぶんもみてもいいですか。',
        ),
        W('本！', 'ほん！'),
        'The librarian takes the book.',
        'A single word is not a polite request.',
      ),
      [
        's',
        'はい。新聞は、あたらしい記事があるうちに、よんでくださいね。',
        'はい。しんぶんは、あたらしいきじがあるうちに、よんでくださいね。',
      ],
      P(
        R('ありがとうございます。すこしだけ見ます。', 'ありがとうございます。すこしだけみます。'),
        W('いや。', 'いや。'),
        'The librarian smiles.',
        'A blunt refusal is rude.',
      ),
      ['s', 'どうぞ。貸し出しのカウンターは、あちらです。', 'どうぞ。かしだしのカウンターは、あちらです。'],
    ],
    [
      ['You want to return a book and read the paper. What do you say?', 1, 'vocab:kaesu'],
      ['The librarian says to read while articles are new. What do you reply?', 3, 'vocab:shinbun'],
    ],
    ['toshokan', 'honya', 'shinbun', 'kiji', 'kashidashi', 'kaesu'],
  ),
  D512: mk(
    'Hakone onsen trip',
    ['img:d512-hakone', 'A ropeway station and an outdoor hot-spring sign beside a mountain.'],
    [
      ['箱根', '#2b8a3e'],
      ['露天風呂', '#1971c2'],
      ['入浴', '#c2255c'],
    ],
    'You buy a pass and learn the bathing rules.',
    ['hakone', 'rotenburo', 'furiipasu', 'onsentamago'],
    ['Buy a free pass', 'Understand bathing rules', 'Say you will try to follow them'],
    [
      [
        '温泉に入るまえに、からだをよくあらうようにしてください。',
        'おんせんにはいるまえに、からだをよくあらうようにしてください。',
        'Please wash well before entering the bath.',
      ],
      ['ロープウェイのフリーパスですか。', 'ロープウェイのフリーパスですか。', 'Is it the ropeway free pass?'],
    ],
    [
      ['s', 'いらっしゃいませ。ロープウェイのフリーパスですか。', 'いらっしゃいませ。ロープウェイのフリーパスですか。'],
      P(
        R('はい、お願いします。', 'はい、おねがいします。'),
        W('フリーパス！', 'フリーパス！'),
        'The clerk issues the pass.',
        'A shouted word is not polite.',
      ),
      [
        's',
        '温泉に入るまえに、からだをよくあらうようにしてください。',
        'おんせんにはいるまえに、からだをよくあらうようにしてください。',
      ],
      P(
        R(
          'はい、そうします。タオルはおゆにつけないようにします。',
          'はい、そうします。タオルはおゆにつけないようにします。',
        ),
        W('わかった。', 'わかった。'),
        'The clerk smiles.',
        'Plain speech is too casual here.',
      ),
      ['s', 'ごゆっくり、どうぞ。', 'ごゆっくり、どうぞ。'],
    ],
    [
      ['The clerk asks if you want the free pass. What do you say?', 1, 'vocab:furiipasu'],
      ['The clerk tells you to wash before bathing. What do you say?', 3, 'vocab:rotenburo'],
    ],
    ['hakone', 'rotenburo', 'nyuuyoku', 'roopuweei', 'furiipasu', 'onsentamago'],
  ),
  D513: mk(
    'Sapporo in winter',
    ['img:d513-sapporo', 'A snowy street with a snow sculpture and people in coats and gloves.'],
    [
      ['雪', '#1971c2'],
      ['雪まつり', '#c2255c'],
      ['手袋', '#e8590c'],
    ],
    'You visit the snow festival on a cold day.',
    ['sapporo', 'yuki', 'yukimatsuri', 'tebukuro'],
    ['Say it is your first time', 'Understand a snowstorm warning', 'Say you will keep warm'],
    [
      ['吹雪になるかもしれません。', 'ふぶきになるかもしれません。', 'It may turn into a snowstorm.'],
      [
        '手袋をわすれたままで、そとへでないでください。',
        'てぶくろをわすれたままで、そとへでないでください。',
        'Please do not go out leaving your gloves behind.',
      ],
    ],
    [
      ['s', 'さむいですね。雪まつりは、はじめてですか。', 'さむいですね。ゆきまつりは、はじめてですか。'],
      P(
        R('はい、はじめてです。雪を見ると、うれしくなります。', 'はい、はじめてです。ゆきをみると、うれしくなります。'),
        W('うん。', 'うん。'),
        'The guide smiles.',
        'A grunt is too casual for a guide.',
      ),
      [
        's',
        '吹雪になるかもしれません。手袋をわすれたままで、そとへでないでください。',
        'ふぶきになるかもしれません。てぶくろをわすれたままで、そとへでないでください。',
      ],
      P(
        R(
          'はい、気をつけます。温かい飲み物をのむようにします。',
          'はい、きをつけます。あたたかいのみものをのむようにします。',
        ),
        W('へいき！', 'へいき！'),
        'The guide nods.',
        'Brushing off a safety warning is rude.',
      ),
      ['s', 'たのしんできてください。', 'たのしんできてください。'],
    ],
    [
      ['The guide asks if this is your first snow festival. What do you say?', 1, 'vocab:yukimatsuri'],
      ['The guide warns of a snowstorm. What do you say?', 3, 'vocab:fubuki'],
    ],
    ['sapporo', 'yuki', 'yukimatsuri', 'fubuki', 'tebukuro', 'atatakai'],
  ),
};
