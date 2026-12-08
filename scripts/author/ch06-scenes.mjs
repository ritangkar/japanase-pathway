// Scene data for D601 to D612. Format as in ch01-scenes.mjs. Original content, unreviewed by a native speaker.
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
  D601: mk(
    'Neighbourhood meeting',
    ['img:d601-chounaikai', 'A community hall with chairs in a circle and a poster about sorting rubbish.'],
    [
      ['町内会', '#364fc7'],
      ['分別', '#2b8a3e'],
      ['騒音', '#c92a2a'],
    ],
    'At the neighbourhood meeting, people discuss rubbish rules and noise.',
    ['chounaikai', 'gomi', 'bunbetsu', 'souon'],
    ['Give an opinion politely', 'Disagree without offending', 'Understand rubbish and noise rules'],
    [
      [
        'ゴミのもんだいをめぐって、いけんがわかれています。',
        'ゴミのもんだいをめぐって、いけんがわかれています。',
        'Opinions are divided over the rubbish issue.',
      ],
      ['騒音のもんだいも、あります。', 'そうおんのもんだいも、あります。', 'There is also a noise problem.'],
    ],
    [
      ['s', 'ゴミの分別をめぐって、いけんがわかれています。', 'ゴミのぶんべつをめぐって、いけんがわかれています。'],
      P(
        R(
          'わたしは賛成です。ルールにもとづいて、わけたほうがいいとおもいます。',
          'わたしはさんせいです。ルールにもとづいて、わけたほうがいいとおもいます。',
        ),
        W('反対！', 'はんたい！'),
        'People nod.',
        'Shouting is not a polite opinion.',
      ),
      ['s', '騒音のもんだいも、あります。', 'そうおんのもんだいも、あります。'],
      P(
        R('そのいけんとは、すこしちがうかんがえがあります。', 'そのいけんとは、すこしちがうかんがえがあります。'),
        W('ちがう！', 'ちがう！'),
        'People listen.',
        'A blunt "wrong!" is rude in a meeting.',
      ),
      ['s', '町内会として、はなしあいましょう。', 'ちょうないかいとして、はなしあいましょう。'],
    ],
    [
      ['Someone proposes a sorting rule. You agree. How do you say it politely?', 1, 'vocab:sansei'],
      ['You see it differently. How do you disagree politely?', 3, 'vocab:hantai'],
    ],
    ['chounaikai', 'gomi', 'souon', 'bunbetsu', 'kaishuu', 'hantai', 'sansei'],
  ),
  D602: mk(
    'Job onboarding',
    ['img:d602-onboarding', 'A new employee receiving a business card and a rule book from a manager.'],
    [
      ['会社', '#364fc7'],
      ['研修', '#2b8a3e'],
      ['名刺', '#e8590c'],
    ],
    'It is your first day at a Japanese company.',
    ['kaisha', 'joushi', 'meishi', 'kisoku'],
    ['Introduce yourself formally', 'Understand company rules', 'Receive a business card'],
    [
      [
        'にゅうしゃにあたって、規則をよんでください。',
        'にゅうしゃにあたって、きそくをよんでください。',
        'On joining, please read the rules.',
      ],
      ['研修は、あしたからです。', 'けんしゅうは、あしたからです。', 'Training starts tomorrow.'],
    ],
    [
      [
        's',
        'はじめまして。にゅうしゃにあたって、規則をよんでください。',
        'はじめまして。にゅうしゃにあたって、きそくをよんでください。',
      ],
      P(
        R('はじめまして。よろしくお願いします。', 'はじめまして。よろしくおねがいします。'),
        W('どうも。', 'どうも。'),
        'Your manager smiles.',
        'Too casual on a first day.',
      ),
      ['s', '上司に名刺をわたしてください。', 'じょうしにめいしをわたしてください。'],
      P(
        R('はい、わかりました。規則はよくよみます。', 'はい、わかりました。きそくはよくよみます。'),
        W('わかった。', 'わかった。'),
        'Your manager nods.',
        'Plain speech is rude to a boss.',
      ),
      ['s', '研修は、あしたからです。', 'けんしゅうは、あしたからです。'],
    ],
    [
      ['Your manager greets you on your first day. What do you say?', 1, 'vocab:kaisha'],
      ['You are told to hand over your business card to your boss. What do you say?', 3, 'vocab:meishi'],
    ],
    ['kaisha', 'shain', 'joushi', 'kenshuu', 'meishi', 'kisoku'],
  ),
  D603: mk(
    'Weekly team meeting',
    ['img:d603-kaigi', 'A meeting room with people around a table and a progress chart on a screen.'],
    [
      ['会議', '#364fc7'],
      ['進捗', '#2b8a3e'],
      ['締め切り', '#c92a2a'],
    ],
    'You report on progress in the weekly meeting.',
    ['kaigi', 'houkoku', 'shinchoku', 'shimekiri'],
    ['Report progress', 'Raise an issue', 'Use hedging'],
    [
      ['進捗はいかがですか。', 'しんちょくはいかがですか。', 'How is progress?'],
      ['このままでは、おくれかねません。', 'このままでは、おくれかねません。', 'At this rate, we may be late.'],
    ],
    [
      ['s', '会議をはじめます。進捗はいかがですか。', 'かいぎをはじめます。しんちょくはいかがですか。'],
      P(
        R(
          'はい、報告します。たいへんだったものの、じゅんちょうです。',
          'はい、ほうこくします。たいへんだったものの、じゅんちょうです。',
        ),
        W('じゅんちょう！', 'じゅんちょう！'),
        'The team listens.',
        'One shouted word is not a report.',
      ),
      ['s', '課題はありますか。', 'かだいはありますか。'],
      P(
        R('すこし、相談したいことがあります。', 'すこし、そうだんしたいことがあります。'),
        W('ない。', 'ない。'),
        'The manager makes a note.',
        'A blunt "no" to a manager is rude.',
      ),
      ['s', '締め切りまでに、相談しましょう。', 'しめきりまでに、そうだんしましょう。'],
    ],
    [
      ['The manager asks how things are going. What do you say?', 1, 'vocab:houkoku'],
      ['The manager asks if there are issues. You have one. What do you say?', 3, 'vocab:soudan'],
    ],
    ['kaigi', 'houkoku', 'shinchoku', 'kadai', 'shimekiri', 'soudan'],
  ),
  D604: mk(
    'Customer service',
    ['img:d604-service', 'A service counter with a broken device, a receipt and a clerk.'],
    [
      ['返品', '#364fc7'],
      ['故障', '#c92a2a'],
      ['交換', '#2b8a3e'],
    ],
    'You return a broken item at a shop.',
    ['okyakusama', 'henpin', 'koshou', 'koukan'],
    ['Explain a problem', 'Request a return or exchange', 'Show a receipt'],
    [
      [
        'お客様、領収書はおもちですか。',
        'おきゃくさま、りょうしゅうしょはおもちですか。',
        'Sir or madam, do you have the receipt?',
      ],
      ['すぐに対応いたします。', 'すぐにたいおういたします。', 'We will deal with it right away.'],
    ],
    [
      ['s', 'いらっしゃいませ。ご用件をうかがいます。', 'いらっしゃいませ。ごようけんをうかがいます。'],
      P(
        R(
          'このきかいが故障してしまいました。返品したいです。',
          'このきかいがこしょうしてしまいました。へんぴんしたいです。',
        ),
        W('こわれた！', 'こわれた！'),
        'The clerk listens.',
        'Shouting does not explain the problem.',
      ),
      ['s', 'お客様、領収書はおもちですか。', 'おきゃくさま、りょうしゅうしょはおもちですか。'],
      P(
        R('はい、これです。交換でもいいです。', 'はい、これです。こうかんでもいいです。'),
        W('ない！', 'ない！'),
        'The clerk checks it.',
        'A blunt "no" is rude.',
      ),
      ['s', 'かしこまりました。すぐに対応いたします。', 'かしこまりました。すぐにたいおういたします。'],
    ],
    [
      [
        'The clerk asks what is wrong. The device is broken and you want to return it. What do you say?',
        1,
        'vocab:henpin',
      ],
      ['The clerk asks for the receipt. You have it. What do you say?', 3, 'vocab:ryoushuusho'],
    ],
    ['okyakusama', 'henpin', 'ryoushuusho', 'koshou', 'koukan', 'taiou'],
  ),
  D605: mk(
    'Mobile phone contract',
    ['img:d605-keitai', 'A phone shop counter with a plan list and a contract with small print.'],
    [
      ['携帯', '#364fc7'],
      ['料金', '#2b8a3e'],
      ['解約', '#c92a2a'],
    ],
    'You sign up for a phone plan and ask about the fine print.',
    ['keitai', 'ryoukin', 'kaiyaku', 'iyakukin'],
    ['Ask about fees', 'Ask about cancelling', 'Read the terms'],
    [
      [
        '解約するばあいは、違約金がかかります。',
        'かいやくするばあいは、いやくきんがかかります。',
        'If you cancel, a penalty fee applies.',
      ],
      ['期間は、にねんかんです。', 'きかんは、にねんかんです。', 'The period is two years.'],
    ],
    [
      ['s', 'ご契約のまえに、料金をごかくにんください。', 'ごけいやくのまえに、りょうきんをごかくにんください。'],
      P(
        R('はい、料金をおしえてください。', 'はい、りょうきんをおしえてください。'),
        W('はやく！', 'はやく！'),
        'The clerk shows the plan.',
        'Rushing the clerk is rude.',
      ),
      ['s', '解約するばあいは、違約金がかかります。', 'かいやくするばあいは、いやくきんがかかります。'],
      P(
        R('期間は、どのくらいですか。', 'きかんは、どのくらいですか。'),
        W('高い！', 'たかい！'),
        'The clerk answers.',
        'That does not ask what you need to know.',
      ),
      ['s', 'にねんかんです。', 'にねんかんです。'],
    ],
    [
      ['The clerk asks you to check the fees. What do you say?', 1, 'vocab:ryoukin'],
      [
        'The clerk mentions a cancellation fee. You want to know the length of the contract. What do you say?',
        3,
        'vocab:kikan',
      ],
    ],
    ['keitai', 'ryoukin', 'kaiyaku', 'tsuushin', 'iyakukin', 'kikan'],
  ),
  D606: mk(
    'Local festival committee',
    ['img:d606-matsuri', 'A table with a schedule, role cards and a sketch of food stalls for a festival.'],
    [
      ['祭り', '#e8590c'],
      ['準備', '#364fc7'],
      ['屋台', '#c2255c'],
    ],
    'The committee decides who does what for the festival.',
    ['matsuri', 'iin', 'yakuwari', 'yatai'],
    ['Volunteer for a role', 'Confirm the schedule', 'Delegate politely'],
    [
      [
        '祭りの準備について、役割をきめましょう。',
        'まつりのじゅんびについて、やくわりをきめましょう。',
        'Let us decide roles for the festival preparations.',
      ],
      [
        '日程は、らいしゅうのどようびです。',
        'にっていは、らいしゅうのどようびです。',
        'The schedule is next Saturday.',
      ],
    ],
    [
      ['s', '祭りの準備について、役割をきめましょう。', 'まつりのじゅんびについて、やくわりをきめましょう。'],
      P(
        R('わたしは、屋台を担当したいです。', 'わたしは、やたいをたんとうしたいです。'),
        W('どうでもいい。', 'どうでもいい。'),
        'The chair writes your name.',
        'That sounds uninterested.',
      ),
      ['s', '日程は、らいしゅうのどようびです。', 'にっていは、らいしゅうのどようびです。'],
      P(
        R('わかりました。委員のみなさんに、れんらくします。', 'わかりました。いいんのみなさんに、れんらくします。'),
        W('わからない。', 'わからない。'),
        'The chair thanks you.',
        'That does not help the committee.',
      ),
      ['s', 'おねがいします。ありがとうございます。', 'おねがいします。ありがとうございます。'],
    ],
    [
      ['The chair asks for volunteers. You want the food stall. What do you say?', 1, 'vocab:yatai'],
      ['The chair gives the date. You will inform the members. What do you say?', 3, 'vocab:iin'],
    ],
    ['matsuri', 'iin', 'yakuwari', 'junbi', 'nittei', 'yatai'],
  ),
  D607: mk(
    'Theatre and museum',
    ['img:d607-geijutsu', 'An exhibition room with framed works and a visitor reading a review.'],
    [
      ['劇場', '#364fc7'],
      ['作品', '#c2255c'],
      ['批評', '#868e96'],
    ],
    'After an exhibition, you talk about what you thought.',
    ['gekijou', 'tenrankai', 'sakuhin', 'kandou'],
    ['Describe your impression', 'Mention a critique', 'Evaluate politely'],
    [
      ['この展覧会は、いかがでしたか。', 'このてんらんかいは、いかがでしたか。', 'How was this exhibition?'],
      [
        '評価は、わかれているようですが。',
        'ひょうかは、わかれているようですが。',
        'Evaluations seem to be divided, though.',
      ],
    ],
    [
      ['s', 'この展覧会は、いかがでしたか。', 'このてんらんかいは、いかがでしたか。'],
      P(
        R('作品にとても感動しました。', 'さくひんにとてもかんどうしました。'),
        W('ふつう。', 'ふつう。'),
        'Your friend smiles.',
        'A flat answer ends the conversation.',
      ),
      ['s', '評価は、わかれているようですが。', 'ひょうかは、わかれているようですが。'],
      P(
        R(
          '批評もおもしろいですが、わたしは見てよかったとおもいます。',
          'ひひょうもおもしろいですが、わたしはみてよかったとおもいます。',
        ),
        W('つまらない。', 'つまらない。'),
        'Your friend agrees.',
        'That is blunt and unexplained.',
      ),
      ['s', 'そうですか。わたしも、もういちど見たいです。', 'そうですか。わたしも、もういちどみたいです。'],
    ],
    [
      ['A friend asks how you found the exhibition. You were moved. What do you say?', 1, 'vocab:kandou'],
      ['A friend says reviews are divided. What do you say?', 3, 'vocab:hihyou'],
    ],
    ['gekijou', 'tenrankai', 'sakuhin', 'hyouka', 'hihyou', 'kandou'],
  ),
  D608: mk(
    'Business trip: Hiroshima',
    ['img:d608-hiroshima', 'A hotel lobby in Hiroshima with a luggage cart and a ferry schedule.'],
    [
      ['広島', '#364fc7'],
      ['出張', '#2b8a3e'],
      ['宮島', '#e8590c'],
    ],
    'You are on a business trip to Hiroshima.',
    ['hiroshima', 'shucchou', 'miyajima', 'torihikisaki'],
    ['Say why you are in Hiroshima', 'Discuss an outing', 'Use travel keigo'],
    [
      [
        '宮島へも、いらっしゃる予定ですか。',
        'みやじまへも、いらっしゃるよていですか。',
        'Are you planning to go to Miyajima too?',
      ],
      ['宿泊は、どちらですか。', 'しゅくはくは、どちらですか。', 'Where are you staying?'],
    ],
    [
      ['s', '広島へ出張ですか。ごくろうさまです。', 'ひろしまへしゅっちょうですか。ごくろうさまです。'],
      P(
        R('はい、取引先との接待があります。', 'はい、とりひきさきとのせったいがあります。'),
        W('そう。', 'そう。'),
        'The hotel clerk nods.',
        'Too casual for a clerk.',
      ),
      ['s', '宮島へも、いらっしゃる予定ですか。', 'みやじまへも、いらっしゃるよていですか。'],
      P(
        R('はい、しごとがおわったら、まいります。', 'はい、しごとがおわったら、まいります。'),
        W('いく。', 'いく。'),
        'The clerk smiles.',
        'Plain speech is too casual for a clerk.',
      ),
      ['s', '宿泊は、どちらですか。', 'しゅくはくは、どちらですか。'],
    ],
    [
      ['The clerk asks if you are here on business. What do you say?', 1, 'vocab:shucchou'],
      ['The clerk asks if you will visit Miyajima. What do you say?', 3, 'vocab:miyajima'],
    ],
    ['hiroshima', 'shucchou', 'miyajima', 'torihikisaki', 'settai', 'shukuhaku'],
  ),
  D609: mk(
    'Tax and pension',
    ['img:d609-zeikin', 'A desk with an official notice, a pension form and a stamp.'],
    [
      ['税金', '#364fc7'],
      ['年金', '#2b8a3e'],
      ['期限', '#c92a2a'],
    ],
    'You receive an official notice and visit the office.',
    ['zeikin', 'nenkin', 'tsuuchi', 'kigen'],
    ['Read an official notice', 'Ask about procedures', 'Note the deadline'],
    [
      [
        '期限までに納付しないと、こまります。',
        'きげんまでにのうふしないと、こまります。',
        'If you do not pay by the deadline, it is a problem.',
      ],
      ['手続きは、あちらです。', 'てつづきは、あちらです。', 'The procedure is over there.'],
    ],
    [
      ['s', '税金の通知がとどいています。', 'ぜいきんのつうちがとどいています。'],
      P(
        R('はい、手続きをしたいです。', 'はい、てつづきをしたいです。'),
        W('いや！', 'いや！'),
        'The clerk guides you.',
        'Refusing a tax notice is not an option.',
      ),
      ['s', '期限までに納付しないと、こまります。', 'きげんまでにのうふしないと、こまります。'],
      P(
        R('わかりました。年金のことも、ききたいです。', 'わかりました。ねんきんのことも、ききたいです。'),
        W('わかった。', 'わかった。'),
        'The clerk nods.',
        'Plain speech is too casual here.',
      ),
      ['s', '手続きは、あちらです。', 'てつづきは、あちらです。'],
    ],
    [
      ['The clerk says your tax notice has arrived. What do you say?', 1, 'vocab:tetsuzuki'],
      ['The clerk tells you the deadline. You also have a pension question. What do you say?', 3, 'vocab:nenkin'],
    ],
    ['zeikin', 'nenkin', 'tsuuchi', 'noufu', 'tetsuzuki', 'kigen'],
  ),
  D610: mk(
    'Editorial study group',
    ['img:d610-shasetsu', 'A table with newspaper editorials and a notepad with an argument outline.'],
    [
      ['社説', '#364fc7'],
      ['議論', '#2b8a3e'],
      ['根拠', '#c92a2a'],
    ],
    'In a study group, you discuss an editorial.',
    ['shasetsu', 'giron', 'shuchou', 'konkyo'],
    ['Question a claim politely', 'Give a conclusion', 'Understand formal written style'],
    [
      [
        'このもんだいは、じゅうようである。',
        'このもんだいは、じゅうようである。',
        'This problem is important. (written)',
      ],
      [
        '批判もあるにせよ、いけんはだいじです。',
        'ひはんもあるにせよ、いけんはだいじです。',
        'Even with criticism, opinions matter.',
      ],
    ],
    [
      ['s', '社説の主張に、根拠はありますか。', 'しゃせつのしゅちょうに、こんきょはありますか。'],
      P(
        R(
          'はい、データがありますが、結論にはもうすこし議論がひつようです。',
          'はい、データがありますが、けつろんにはもうすこしぎろんがひつようです。',
        ),
        W('わからない。', 'わからない。'),
        'The group nods.',
        'That does not contribute.',
      ),
      ['s', '批判もあるにせよ、いけんはだいじです。', 'ひはんもあるにせよ、いけんはだいじです。'],
      P(
        R('はい、そうおもいます。', 'はい、そうおもいます。'),
        W('そうだよ。', 'そうだよ。'),
        'The group agrees.',
        'Too casual for a study group.',
      ),
      ['s', 'では、結論をまとめましょう。', 'では、けつろんをまとめましょう。'],
    ],
    [
      ['The leader asks if the editorial has evidence. How do you answer?', 1, 'vocab:konkyo'],
      ['The leader says criticism does not erase opinion. How do you agree?', 3, 'vocab:hihan'],
    ],
    ['shasetsu', 'giron', 'shuchou', 'konkyo', 'ketsuron', 'hihan'],
  ),
  D611: mk(
    'Business dinner',
    ['img:d611-konshinkai', 'A banquet table with glasses raised and a seating arrangement card.'],
    [
      ['乾杯', '#c2255c'],
      ['上座', '#364fc7'],
      ['遠慮', '#2b8a3e'],
    ],
    'At a company dinner, you handle the toast and the seating.',
    ['kanpai', 'konshinkai', 'kamiza', 'enryo'],
    ['Give a short thank-you', 'Accept a drink politely', 'Know where to sit'],
    [
      [
        'かんぱいのまえに、ひとこと、お願いします。',
        'かんぱいのまえに、ひとこと、おねがいします。',
        'Before the toast, please say a few words.',
      ],
      ['ごえんりょなく、どうぞ。', 'ごえんりょなく、どうぞ。', 'Please, do not hold back.'],
    ],
    [
      ['s', 'かんぱいのまえに、ひとこと、お願いします。', 'かんぱいのまえに、ひとこと、おねがいします。', 'honorific'],
      P(
        R('本日は、おまねきいただき、ありがとうございます。', 'ほんじつは、おまねきいただき、ありがとうございます。'),
        W('かんぱい！', 'かんぱい！'),
        'Everyone raises their glasses.',
        'Shouting the toast skips the thank-you.',
      ),
      ['s', 'どうぞ、おしゃくさせてください。', 'どうぞ、おしゃくさせてください。', 'honorific'],
      P(
        R('ありがとうございます。えんりょなく、いただきます。', 'ありがとうございます。えんりょなく、いただきます。'),
        W('いらない。', 'いらない。'),
        'Your host pours.',
        'Refusing bluntly is rude.',
      ),
      ['s', 'ごえんりょなく、どうぞ。', 'ごえんりょなく、どうぞ。', 'honorific'],
    ],
    [
      ['The host asks for a few words before the toast. What do you say?', 1, 'vocab:kanpai'],
      ['A senior colleague offers to pour your drink. What do you say?', 3, 'vocab:enryo'],
    ],
    ['kanpai', 'konshinkai', 'kanji', 'kamiza', 'enryo', 'shitsurei'],
  ),
  D612: mk(
    'Capstone: a week in Japan',
    ['img:d612-capstone', 'A train window with a view of mountains and a notebook of memories.'],
    [
      ['思い出', '#c2255c'],
      ['目標', '#364fc7'],
      ['未来', '#2b8a3e'],
    ],
    'You look back on your journey and say what is next.',
    ['omoide', 'mokuhyou', 'keiken', 'seichou'],
    ['Look back on the journey', 'State a goal', 'Thank the people who helped'],
    [
      ['これからの目標は、なんですか。', 'これからのもくひょうは、なんですか。', 'What is your goal from now?'],
      [
        '思い出を、たいせつにしてくださいね。',
        'おもいでを、たいせつにしてくださいね。',
        'Please treasure your memories.',
      ],
    ],
    [
      ['s', 'いっしゅうかんの日本は、いかがでしたか。', 'いっしゅうかんのにほんは、いかがでしたか。'],
      P(
        R('たくさんの経験ができて、感謝しています。', 'たくさんのけいけんができて、かんしゃしています。'),
        W('ふつう。', 'ふつう。'),
        'Your friend smiles.',
        'A flat answer does not match the journey.',
      ),
      ['s', 'これからの目標は、なんですか。', 'これからのもくひょうは、なんですか。'],
      P(
        R('もっとにほんごをべんきょうして、成長したいです。', 'もっとにほんごをべんきょうして、せいちょうしたいです。'),
        W('ない。', 'ない。'),
        'Your friend cheers.',
        'Having no goal ends the conversation.',
      ),
      ['s', '思い出を、たいせつにしてくださいね。', 'おもいでを、たいせつにしてくださいね。'],
    ],
    [
      ['A friend asks how your journey was. What do you say?', 1, 'vocab:keiken'],
      ['A friend asks about your goal. What do you say?', 3, 'vocab:mokuhyou'],
    ],
    ['omoide', 'mokuhyou', 'keiken', 'seichou', 'kansha', 'mirai'],
  ),
};
