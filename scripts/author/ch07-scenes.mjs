// Scene data for P01 to P14. Format as in ch01-scenes.mjs. Original content, unreviewed by a native speaker.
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
const img = (id, alt) => [`img:${id}`, alt];

export const SCENES = {
  P01: mk(
    'Introducing yourself professionally',
    img('p01-intro', 'Two people exchanging greetings at a meeting room door.'),
    [
      ['はじめまして', '#364fc7'],
      ['挨拶', '#2b8a3e'],
      ['勤務', '#e8590c'],
    ],
    'You meet a client for the first time.',
    ['hajimemashite', 'aisatsu', 'kinmu', 'shokugyou'],
    ['Introduce yourself with 申します', 'Say where you work', 'Close with よろしくお願いいたします'],
    [
      [
        'はじめまして。ブラウンともうします。',
        'はじめまして。ブラウンともうします。',
        'Nice to meet you. My name is Brown.',
      ],
      ['どちらにご勤務ですか。', 'どちらにごきんむですか。', 'Where do you work?'],
    ],
    [
      ['s', 'はじめまして。ご挨拶をお願いします。', 'はじめまして。ごあいさつをおねがいします。'],
      P(
        R(
          'はじめまして。ブラウンともうします。よろしくお願いいたします。',
          'はじめまして。ブラウンともうします。よろしくおねがいいたします。',
        ),
        W('ブラウン。', 'ブラウン。'),
        'The client bows.',
        'A bare name is too abrupt in a business meeting.',
      ),
      ['s', 'どちらにご勤務ですか。', 'どちらにごきんむですか。'],
      P(
        R('システムのかいしゃで、はたらいております。', 'システムのかいしゃで、はたらいております。'),
        W('はたらいてる。', 'はたらいてる。'),
        'The client nods.',
        'Plain speech is not suitable with a client.',
      ),
      ['s', 'そうですか。どうぞ、よろしくお願いいたします。', 'そうですか。どうぞ、よろしくおねがいいたします。'],
    ],
    [
      ['The client asks you to greet them. What do you say?', 1, 'vocab:aisatsu'],
      ['The client asks where you work. What do you say?', 3, 'vocab:kinmu'],
    ],
    ['hajimemashite', 'moushi', 'aisatsu', 'kinmu', 'shokugyou'],
  ),
  P02: mk(
    'Explaining your role',
    img('p02-role', 'A whiteboard with boxes for design, development and operations.'),
    [
      ['設計', '#364fc7'],
      ['開発', '#2b8a3e'],
      ['運用', '#e8590c'],
    ],
    'You explain what you do on a project.',
    ['sekkei', 'kaihatsu', 'unyou', 'shigoto'],
    ['Say what you are in charge of', 'Mention responsibility', 'Use ております'],
    [
      [
        '設計と開発をたんとうしております。',
        'せっけいとかいはつをたんとうしております。',
        'I am in charge of design and development.',
      ],
      ['責任をもってやります。', 'せきにんをもってやります。', 'I will do it responsibly.'],
    ],
    [
      ['s', 'あなたの仕事について、おしえてください。', 'あなたのしごとについて、おしえてください。'],
      P(
        R(
          'わたしは、システムの設計と開発をたんとうしております。',
          'わたしは、システムのせっけいとかいはつをたんとうしております。',
        ),
        W('せっけい！', 'せっけい！'),
        'The listener nods.',
        'One word does not explain your role.',
      ),
      ['s', '運用も、されていますか。', 'うんようも、されていますか。'],
      P(
        R(
          'はい、運用もおこなっております。責任をもってやります。',
          'はい、うんようもおこなっております。せきにんをもってやります。',
        ),
        W('やってる。', 'やってる。'),
        'The listener smiles.',
        'Plain speech is too casual.',
      ),
      ['s', 'たよりになりますね。', 'たよりになりますね。'],
    ],
    [
      ['You are asked about your work. What do you say?', 1, 'vocab:sekkei'],
      ['You are asked about operations. What do you say?', 3, 'vocab:unyou'],
    ],
    ['sekkei', 'kaihatsu', 'unyou', 'sekinin', 'shigoto'],
  ),
  P03: mk(
    'Basic business politeness',
    img('p03-politeness', 'A reception desk with a bowing receptionist and a waiting visitor.'),
    [
      ['少々', '#364fc7'],
      ['承知', '#2b8a3e'],
      ['恐れ入ります', '#e8590c'],
    ],
    'You greet a visitor at a reception desk.',
    ['shoushou', 'omatase', 'osoreirimasu', 'shouchi'],
    ['Say "please wait a moment"', 'Apologise for keeping someone waiting', 'Reply with かしこまりました'],
    [
      ['少々お待ちください。', 'しょうしょうおまちください。', 'Please wait a moment.'],
      ['お待たせいたしました。', 'おまたせいたしました。', 'Thank you for waiting.'],
    ],
    [
      ['s', 'お待たせいたしました。少々お待ちください。', 'おまたせいたしました。しょうしょうおまちください。'],
      P(
        R('はい、かしこまりました。', 'はい、かしこまりました。'),
        W('はやく！', 'はやく！'),
        'The receptionist bows.',
        'Rushing the receptionist is rude.',
      ),
      ['s', '恐れ入りますが、お名前をお願いいたします。', 'おそれいりますが、おなまえをおねがいいたします。'],
      P(
        R('はい、ブラウンです。よろしくお願いいたします。', 'はい、ブラウンです。よろしくおねがいいたします。'),
        W('ブラウン。', 'ブラウン。'),
        'The receptionist writes it down.',
        'A bare name is too abrupt.',
      ),
      ['s', 'ありがとうございます。', 'ありがとうございます。'],
    ],
    [
      ['The receptionist asks you to wait. What do you say?', 1, 'vocab:shoushou'],
      ['The receptionist asks for your name politely. What do you say?', 3, 'vocab:osoreirimasu'],
    ],
    ['shoushou', 'omatase', 'osoreirimasu', 'shouchi', 'kashikomarimashita'],
  ),
  P04: mk(
    'Project discussion basics',
    img('p04-project', 'A project plan on a screen with requirements and a timeline.'),
    [
      ['案件', '#364fc7'],
      ['要件', '#2b8a3e'],
      ['仕様', '#e8590c'],
    ],
    'You talk about a new project with a colleague.',
    ['anken', 'youken', 'shiyou', 'sukejuuru'],
    ['Ask about requirements', 'Understand that specs may change', 'Ask for priorities'],
    [
      [
        '案件のスケジュールについて、はなしましょう。',
        'あんけんのスケジュールについて、はなしましょう。',
        'Let us talk about the project schedule.',
      ],
      ['まだ仕様がかわるかもしれません。', 'まだしようがかわるかもしれません。', 'The specification may still change.'],
    ],
    [
      ['s', '案件のスケジュールについて、はなしましょう。', 'あんけんのスケジュールについて、はなしましょう。'],
      P(
        R('はい、要件はもうきまっていますか。', 'はい、ようけんはもうきまっていますか。'),
        W('はやく！', 'はやく！'),
        'Your colleague opens the document.',
        'Rushing a colleague is rude.',
      ),
      ['s', 'まだ仕様がかわるかもしれません。', 'まだしようがかわるかもしれません。'],
      P(
        R('では、優先するものをおしえてください。', 'では、ゆうせんするものをおしえてください。'),
        W('しらない。', 'しらない。'),
        'Your colleague lists them.',
        'That does not move the discussion on.',
      ),
      ['s', 'メールでおくります。', 'メールでおくります。'],
    ],
    [
      ['You open a project talk. What do you ask first?', 1, 'vocab:youken'],
      ['A colleague says the spec may change. What do you ask?', 3, 'vocab:yuusen'],
    ],
    ['anken', 'youken', 'shiyou', 'sukejuuru', 'yuusen'],
  ),
  P05: mk(
    'Meeting participation',
    img('p05-meeting', 'A meeting table with materials and an agenda on the wall.'),
    [
      ['質問', '#364fc7'],
      ['資料', '#2b8a3e'],
      ['議題', '#e8590c'],
    ],
    'You join a meeting and ask a question.',
    ['shitsumon', 'shiryou', 'kyouyuu', 'gidai'],
    ['Say you have a question', 'Ask to confirm', 'Use でよろしいでしょうか'],
    [
      ['資料は共有しましたか。', 'しりょうはきょうゆうしましたか。', 'Did you share the materials?'],
      ['どうぞ、ご発言ください。', 'どうぞ、ごはつげんください。', 'Please, go ahead and speak.'],
    ],
    [
      ['s', '資料は共有しましたか。', 'しりょうはきょうゆうしましたか。'],
      P(
        R('はい、共有しました。質問があります。', 'はい、きょうゆうしました。しつもんがあります。'),
        W('した！', 'した！'),
        'The chair invites you to speak.',
        'A shouted "did it!" is too casual.',
      ),
      ['s', 'どうぞ、ご発言ください。', 'どうぞ、ごはつげんください。'],
      P(
        R(
          'かくにんさせてください。議題は二つでよろしいでしょうか。',
          'かくにんさせてください。ぎだいはふたつでよろしいでしょうか。',
        ),
        W('わからん！', 'わからん！'),
        'The chair confirms.',
        'That is rude in a meeting.',
      ),
      ['s', 'はい、二つです。', 'はい、ふたつです。'],
    ],
    [
      [
        'The chair asks if you shared the materials. You did and have a question. What do you say?',
        1,
        'vocab:shitsumon',
      ],
      ['The chair gives you the floor. You want to confirm the agenda. What do you say?', 3, 'vocab:gidai'],
    ],
    ['shitsumon', 'shiryou', 'kyouyuu', 'hatsugen', 'gidai'],
  ),
  P06: mk(
    'Technical questions',
    img('p06-technical', 'A screen showing an error and two environment labels.'),
    [
      ['再現', '#364fc7'],
      ['環境', '#2b8a3e'],
      ['本番', '#c92a2a'],
    ],
    'You answer questions about an error.',
    ['saigen', 'tejun', 'kankyou', 'honban'],
    ['Describe where you tested', 'Say what is the same', 'Offer to confirm'],
    [
      [
        'エラーの再現手順をおしえてください。',
        'エラーのさいげんてじゅんをおしえてください。',
        'Please tell me the steps to reproduce the error.',
      ],
      ['設定はおなじですか。', 'せっていはおなじですか。', 'Are the settings the same?'],
    ],
    [
      ['s', 'エラーの再現手順をおしえてください。', 'エラーのさいげんてじゅんをおしえてください。'],
      P(
        R(
          '検証環境で、ためしました。本番では出ていません。',
          'けんしょうかんきょうで、ためしました。ほんばんではでていません。',
        ),
        W('しらない！', 'しらない！'),
        'The engineer notes it.',
        'Not helpful and rude.',
      ),
      ['s', '設定はおなじですか。', 'せっていはおなじですか。'],
      P(
        R('はい、おなじです。かくにんします。', 'はい、おなじです。かくにんします。'),
        W('たぶん。', 'たぶん。'),
        'The engineer nods.',
        'A vague plain answer is too casual.',
      ),
      ['s', 'おねがいします。', 'おねがいします。'],
    ],
    [
      ['You are asked how to reproduce the error. What do you say?', 1, 'vocab:saigen'],
      ['You are asked if the settings match. What do you say?', 3, 'vocab:settei'],
    ],
    ['saigen', 'tejun', 'kankyou', 'honban', 'kenshou', 'settei'],
  ),
  P07: mk(
    'Explaining technical problems',
    img('p07-incident', 'A dashboard showing an outage warning and a status note.'),
    [
      ['障害', '#c92a2a'],
      ['影響', '#e8590c'],
      ['復旧', '#2b8a3e'],
    ],
    'You explain an incident to your team.',
    ['hassei', 'shougai', 'eikyou', 'fukkyuu'],
    ['Report an incident', 'State a cause cautiously', 'Say what you will do first'],
    [
      ['障害が発生しています。', 'しょうがいがはっせいしています。', 'A fault is occurring.'],
      [
        'たいおうほうしんを、おしえてください。',
        'たいおうほうしんを、おしえてください。',
        'Please tell me the response plan.',
      ],
    ],
    [
      ['s', '障害が発生しています。影響はありますか。', 'しょうがいがはっせいしています。えいきょうはありますか。'],
      P(
        R(
          'はい、げんいんは設定にあるとかんがえられます。調査します。',
          'はい、げんいんはせっていにあるとかんがえられます。ちょうさします。',
        ),
        W('しらん！', 'しらん！'),
        'The team listens.',
        'That is rude and unhelpful.',
      ),
      ['s', 'たいおうほうしんを、おしえてください。', 'たいおうほうしんを、おしえてください。'],
      P(
        R('まず復旧して、そのあとで調査します。', 'まずふっきゅうして、そのあとでちょうさします。'),
        W('なおす。', 'なおす。'),
        'The team agrees.',
        'Plain one-word speech is too casual.',
      ),
      ['s', 'ありがとうございます。', 'ありがとうございます。'],
    ],
    [
      ['You are asked about the impact. You think the cause is a setting. What do you say?', 1, 'vocab:eikyou'],
      ['You are asked for the plan. What do you say?', 3, 'vocab:houshin'],
    ],
    ['hassei', 'shougai', 'eikyou', 'houshin', 'fukkyuu', 'chousa'],
  ),
  P08: mk(
    'Requirements and estimates',
    img('p08-estimate', 'A spreadsheet with person-hours, delivery date and costs.'),
    [
      ['見積もり', '#364fc7'],
      ['工数', '#2b8a3e'],
      ['納期', '#c92a2a'],
    ],
    'You discuss an estimate with a client.',
    ['youkenteigi', 'mitsumori', 'kousuu', 'nouki'],
    ['Give a timeline', 'Mention effort and cost', 'Promise to summarise'],
    [
      [
        '要件定義は、いつおわりますか。',
        'ようけんていぎは、いつおわりますか。',
        'When does requirements definition finish?',
      ],
      [
        '納期と費用の範囲も、おしえてください。',
        'のうきとひようのはんいも、おしえてください。',
        'Please also tell me the delivery date and cost range.',
      ],
    ],
    [
      ['s', '要件定義は、いつおわりますか。', 'ようけんていぎは、いつおわりますか。'],
      P(
        R(
          'らいしゅうのおわりです。見積もりは、工数でだします。',
          'らいしゅうのおわりです。みつもりは、こうすうでだします。',
        ),
        W('もうすぐ！', 'もうすぐ！'),
        'The client notes it.',
        'A vague shout does not answer.',
      ),
      ['s', '納期と費用の範囲も、おしえてください。', 'のうきとひようのはんいも、おしえてください。'],
      P(
        R('はい、まとめておしらせします。', 'はい、まとめておしらせします。'),
        W('あとで！', 'あとで！'),
        'The client thanks you.',
        'A shouted "later" is rude.',
      ),
      ['s', 'おねがいします。', 'おねがいします。'],
    ],
    [
      ['The client asks when requirements will be done. What do you say?', 1, 'vocab:youkenteigi'],
      ['The client asks for delivery and cost. What do you say?', 3, 'vocab:nouki'],
    ],
    ['youkenteigi', 'mitsumori', 'kousuu', 'nouki', 'hiyou', 'han-i'],
  ),
  P09: mk(
    'Business email',
    img('p09-email', 'An email window with subject, recipient and attachment fields.'),
    [
      ['件名', '#364fc7'],
      ['添付', '#2b8a3e'],
      ['署名', '#e8590c'],
    ],
    'A colleague reviews your email draft.',
    ['kenmei', 'honbun', 'tenpu', 'atesaki'],
    ['Write a clear subject', 'Include an apology', 'Check recipient and signature'],
    [
      [
        'メールの件名は、わかりやすくしてください。',
        'メールのけんめいは、わかりやすくしてください。',
        'Please make the subject clear.',
      ],
      ['添付ファイルも、わすれずに。', 'てんぷファイルも、わすれずに。', 'Do not forget the attachment either.'],
    ],
    [
      ['s', 'メールの件名は、わかりやすくしてください。', 'メールのけんめいは、わかりやすくしてください。'],
      P(
        R(
          'はい、お詫びのメールには、ていねいな本文をかきます。',
          'はい、おわびのメールには、ていねいなほんぶんをかきます。',
        ),
        W('わかった。', 'わかった。'),
        'Your colleague nods.',
        'Too casual for a colleague who is reviewing.',
      ),
      ['s', '添付ファイルも、わすれずに。', 'てんぷファイルも、わすれずに。'],
      P(
        R('はい、宛先と署名も、かくにんします。', 'はい、あてさきとしょめいも、かくにんします。'),
        W('うるさい。', 'うるさい。'),
        'Your colleague smiles.',
        'That is rude.',
      ),
      ['s', 'おねがいします。', 'おねがいします。'],
    ],
    [
      ['A colleague reviews your draft and asks about the subject. What do you say?', 1, 'vocab:kenmei'],
      ['A colleague reminds you about the attachment. What do you say?', 3, 'vocab:tenpu'],
    ],
    ['kenmei', 'honbun', 'owabi', 'tenpu', 'atesaki', 'shomei'],
  ),
  P10: mk(
    'Status updates',
    img('p10-status', 'A task board with completed, delayed and risky items.'),
    [
      ['完了', '#2b8a3e'],
      ['遅延', '#c92a2a'],
      ['リスク', '#e8590c'],
    ],
    'You give a short status update.',
    ['kanryou', 'chien', 'risuku', 'joukyou'],
    ['Report what is complete', 'Name a risk', 'Give an outlook'],
    [
      ['進行状況はどうですか。', 'しんこうじょうきょうはどうですか。', 'How is progress?'],
      ['リスクはありますか。', 'リスクはありますか。', 'Are there any risks?'],
    ],
    [
      ['s', '進行状況はどうですか。', 'しんこうじょうきょうはどうですか。'],
      P(
        R('さぎょうは完了しました。遅延はありません。', 'さぎょうはかんりょうしました。ちえんはありません。'),
        W('ふつう。', 'ふつう。'),
        'The manager nods.',
        'A flat answer is not a report.',
      ),
      ['s', 'リスクはありますか。', 'リスクはありますか。'],
      P(
        R('すこしかだいがあります。見込みをおしらせします。', 'すこしかだいがあります。みこみをおしらせします。'),
        W('ない。', 'ない。'),
        'The manager makes a note.',
        'A bare "no" is too blunt.',
      ),
      ['s', 'わかりました。おねがいします。', 'わかりました。おねがいします。'],
    ],
    [
      ['The manager asks for progress. Work is done on time. What do you say?', 1, 'vocab:kanryou'],
      ['The manager asks about risks. You have one. What do you say?', 3, 'vocab:risuku'],
    ],
    ['kanryou', 'chien', 'risuku', 'joukyou', 'mikomi', 'shinkou'],
  ),
  P11: mk(
    'Client communication',
    img('p11-client', 'A client and a consultant at a table, with a polite refusal on paper.'),
    [
      ['恐縮', '#364fc7'],
      ['検討', '#2b8a3e'],
      ['断る', '#c92a2a'],
    ],
    'A client asks for something you cannot give.',
    ['kusshon', 'kyoushuku', 'kotowaru', 'kentou'],
    ['Soften a refusal', 'Offer to consider', 'Apologise appropriately'],
    [
      [
        'もうすこし安くしていただけませんか。',
        'もうすこしやすくしていただけませんか。',
        'Could you make it a little cheaper?',
      ],
      [
        '申し訳ありませんが、ごりかいください。',
        'もうしわけありませんが、ごりかいください。',
        'We are sorry, but please understand.',
      ],
    ],
    [
      ['s', 'もうすこし安くしていただけませんか。', 'もうすこしやすくしていただけませんか。'],
      P(
        R(
          '恐縮ですが、むずかしいかとぞんじます。検討させてください。',
          'きょうしゅくですが、むずかしいかとぞんじます。けんとうさせてください。',
        ),
        W('むり！', 'むり！'),
        'The client nods.',
        'A blunt refusal ruins the relationship.',
      ),
      ['s', 'そうですか。わかりました。', 'そうですか。わかりました。'],
      P(
        R('申し訳ありません。ありがとうございます。', 'もうしわけありません。ありがとうございます。'),
        W('ごめん。', 'ごめん。'),
        'The client smiles.',
        'Too casual for a client.',
      ),
      ['s', 'よろしくお願いいたします。', 'よろしくおねがいいたします。'],
    ],
    [
      ['The client asks for a discount you cannot give. What do you say?', 1, 'vocab:kyoushuku'],
      ['You close the exchange politely. What do you say?', 3, 'vocab:moushiwake'],
    ],
    ['kusshon', 'kyoushuku', 'kotowaru', 'kentou', 'muzukashii', 'moushiwake'],
  ),
  P12: mk(
    'Architecture discussion',
    img('p12-architecture', 'A diagram of connected systems with arrows for migration.'),
    [
      ['構成', '#364fc7'],
      ['拡張性', '#2b8a3e'],
      ['移行', '#e8590c'],
    ],
    'You explain a system design.',
    ['kousei', 'kakuchousei', 'kayousei', 'ikou'],
    ['Explain the structure', 'Mention scalability and availability', 'Describe a migration'],
    [
      ['構成を説明してください。', 'こうせいをせつめいしてください。', 'Please explain the configuration.'],
      [
        '連携先との移行は、どうしますか。',
        'れんけいさきとのいこうは、どうしますか。',
        'How will migration with integrated systems go?',
      ],
    ],
    [
      ['s', '構成を説明してください。', 'こうせいをせつめいしてください。'],
      P(
        R(
          'はい、拡張性と可用性をかんがえて、設計しました。',
          'はい、かくちょうせいとかようせいをかんがえて、せっけいしました。',
        ),
        W('ふつう！', 'ふつう！'),
        'The listener nods.',
        'That says nothing about the design.',
      ),
      ['s', '連携先との移行は、どうしますか。', 'れんけいさきとのいこうは、どうしますか。'],
      P(
        R('すこしずつ移行します。', 'すこしずついこうします。'),
        W('いっきに！', 'いっきに！'),
        'The listener agrees.',
        'A shouted plan is not professional.',
      ),
      ['s', 'わかりました。', 'わかりました。'],
    ],
    [
      ['You are asked about the structure. What do you say?', 1, 'vocab:kousei'],
      ['You are asked how you will migrate. What do you say?', 3, 'vocab:ikou'],
    ],
    ['kousei', 'kakuchousei', 'kayousei', 'renkei', 'ikou'],
  ),
  P13: mk(
    'Timelines and negotiation',
    img('p13-negotiation', 'A calendar with a release date moved forward and back.'),
    [
      ['前倒し', '#364fc7'],
      ['調整', '#2b8a3e'],
      ['合意', '#e8590c'],
    ],
    'You negotiate a release date.',
    ['maedaoshi', 'ushirodaoshi', 'chousei', 'goui'],
    ['Respond to a request to bring forward', 'Propose a new date', 'Reach an agreement'],
    [
      ['リリースを前倒しできますか。', 'リリースをまえだおしできますか。', 'Can you bring the release forward?'],
      ['延期は避けたいです。', 'えんきはさけたいです。', 'We want to avoid postponement.'],
    ],
    [
      ['s', 'リリースを前倒しできますか。', 'リリースをまえだおしできますか。'],
      P(
        R('調整してみます。後ろ倒しになるかもしれません。', 'ちょうせいしてみます。うしろだおしになるかもしれません。'),
        W('むり！', 'むり！'),
        'The client listens.',
        'A blunt refusal is not a negotiation.',
      ),
      ['s', 'では、いつなら合意できますか。', 'では、いつならごういできますか。'],
      P(
        R('らいしゅうなら、合意できるとおもいます。', 'らいしゅうなら、ごういできるとおもいます。'),
        W('しらない。', 'しらない。'),
        'The client nods.',
        'That does not help the negotiation.',
      ),
      ['s', 'ありがとうございます。延期は避けたいです。', 'ありがとうございます。えんきはさけたいです。'],
    ],
    [
      ['The client asks to bring the release forward. What do you say?', 1, 'vocab:chousei'],
      ['The client asks when you can agree. What do you say?', 3, 'vocab:goui'],
    ],
    ['maedaoshi', 'ushirodaoshi', 'chousei', 'goui', 'enki', 'koushou'],
  ),
  P14: mk(
    'Presenting and Q&A',
    img('p14-presentation', 'A presenter at a screen with a slide titled overview.'),
    [
      ['説明', '#364fc7'],
      ['概要', '#2b8a3e'],
      ['質疑応答', '#e8590c'],
    ],
    'You present results and take questions.',
    ['setsumei', 'honjitsu', 'gaiyou', 'shitsugiouutou'],
    ['Open a presentation', 'Present results', 'Move to Q&A'],
    [
      [
        '本日は、ご説明をお願いします。',
        'ほんじつは、ごせつめいをおねがいします。',
        'Please give your explanation today.',
      ],
      ['以上です。', 'いじょうです。', 'That is all.'],
    ],
    [
      ['s', '本日は、ご説明をお願いします。', 'ほんじつは、ごせつめいをおねがいします。'],
      P(
        R('本日は、概要と結果についてご説明します。', 'ほんじつは、がいようとけっかについてごせつめいします。'),
        W('はじめます！', 'はじめます！'),
        'The audience settles.',
        'A shouted start is not a proper opening.',
      ),
      ['s', 'ご質問はありますか。', 'ごしつもんはありますか。'],
      P(
        R('以上です。質疑応答にうつります。', 'いじょうです。しつぎおうとうにうつります。'),
        W('おわり。', 'おわり。'),
        'The audience asks questions.',
        'A bare "finished" is too abrupt.',
      ),
      ['s', 'ありがとうございました。', 'ありがとうございました。'],
    ],
    [
      ['You open the presentation. What do you say?', 1, 'vocab:honjitsu'],
      ['You finish and move to questions. What do you say?', 3, 'vocab:ijou'],
    ],
    ['setsumei', 'honjitsu', 'gaiyou', 'shitsugiouutou', 'ijou', 'kekka'],
  ),
};
