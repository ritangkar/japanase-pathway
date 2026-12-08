/**
 * Rule-based checks for a Japanese business email. This is a fixed list of well-known conventions, not a language
 * model: it cannot judge grammar, meaning or tone beyond these rules, and `NOT_CHECKED` says so in the UI.
 */
export type Audience = 'superior' | 'peer' | 'external';
export interface Finding {
  id: string;
  level: 'fix' | 'note';
  title: string;
  seen: string;
  why: string;
  better?: string;
}
export interface CheckResult {
  findings: Finding[];
  passed: string[];
}
export interface EmailDraft {
  subject: string;
  body: string;
  audience: Audience;
}

export const NOT_CHECKED = [
  'Whether your sentences are grammatical or mean what you intend.',
  'Word choice and kanji accuracy.',
  'Whether the tone suits this particular person and company.',
  'Anything outside the rules listed here: a clean result is not a guarantee.',
];

const POLITE_END =
  /(です|ます|ません|ました|ませんでした|でした|ください|ませ|ございます|でしょう|でしょうか|ませんか|いたします|致します|申し上げます|くださいませ|ませんでしょうか)$/;
const PLAIN_END =
  /([るうくぐすつぬぶむ]|だ|である|ではない|じゃない|ない|する|した|いる|ある|った|んだ|たい|だね|だよ|よ|ね|かな|けど)$/;
const TITLES = /(様|御中|各位|部長|課長|社長|先生|殿|さん|チーム|リーダー|マネージャー|担当者|ご担当者様)$/;

const sentences = (body: string) =>
  body
    .split(/[。！？!?\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 5);

const lines = (body: string) =>
  body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

export function checkEmail(d: EmailDraft): CheckResult {
  const f: Finding[] = [];
  const ok: string[] = [];
  const body = d.body.trim();
  const ls = lines(body);
  const all = `${d.subject}\n${body}`;
  const add = (x: Finding) => f.push(x);

  // Subject
  if (!d.subject.trim())
    add({
      id: 'subject-missing',
      level: 'fix',
      title: 'No subject line (件名)',
      seen: '(empty)',
      why: 'A business email always has a subject that says what it is about, so it can be found and triaged.',
      better: 'ご確認のお願い（設計書）',
    });
  else if (/^(お願い|こんにちは|質問|連絡|test|テスト)$/i.test(d.subject.trim()))
    add({
      id: 'subject-vague',
      level: 'fix',
      title: 'Subject too vague',
      seen: d.subject.trim(),
      why: 'Say what the email is about, not just that it exists. Put the topic first and the action after it.',
      better: '〇〇の件（ご確認のお願い）',
    });
  else ok.push('Has a specific subject line');

  // Address line
  const first = ls[0] ?? '';
  if (!TITLES.test(first.replace(/[、,：:]$/, '')) && !/(様|御中|各位)/.test(first))
    add({
      id: 'address-missing',
      level: 'fix',
      title: 'No address line (宛名) at the top',
      seen: first.slice(0, 20) || '(empty)',
      why: 'Start with who the email is for: company and name plus 様 outside, a name plus the job title inside.',
      better: d.audience === 'external' ? '株式会社〇〇 佐藤様' : '田中部長',
    });
  else ok.push('Starts with an address line');
  const dbl = first.match(/(部長|課長|社長|先生|マネージャー|リーダー)(様|さん)/);
  if (dbl)
    add({
      id: 'double-honorific',
      level: 'fix',
      title: 'Title and 様 together',
      seen: dbl[0],
      why: 'A job title is already respectful. Adding 様 or さん doubles the honorific, which reads as an error.',
      better: dbl[1] ?? '',
    });
  if (d.audience === 'external' && first && !/(様|御中|各位)/.test(first))
    add({
      id: 'external-address',
      level: 'fix',
      title: 'Outside readers get 様 (or 御中 for a company)',
      seen: first,
      why: 'Titles alone, or さん, are for colleagues. To a client or partner use 様.',
      better: `${first.replace(/さん$/, '')}様`,
    });

  // Opening greeting
  const hasGreeting =
    /(お世話になっております|お世話になります|お疲れ様です|お疲れさまです|はじめまして|初めまして|ご無沙汰|突然のご連絡)/.test(
      body,
    );
  if (!hasGreeting)
    add({
      id: 'greeting-missing',
      level: 'fix',
      title: 'No opening greeting',
      seen: '(none found)',
      why: 'Emails open with a set phrase before the business. It is expected even when the message is short.',
      better: d.audience === 'external' ? 'いつもお世話になっております。' : 'お疲れ様です。',
    });
  else ok.push('Has an opening greeting');
  if (d.audience === 'external' && /お疲れ(様|さま)です/.test(body))
    add({
      id: 'otsukare-external',
      level: 'fix',
      title: 'お疲れ様です is for colleagues',
      seen: 'お疲れ様です',
      why: 'Outside the company the usual opening is いつもお世話になっております (or はじめまして for a first contact).',
      better: 'いつもお世話になっております。',
    });
  if (/ご苦労(様|さま)/.test(body) && d.audience !== 'peer')
    add({
      id: 'gokurou',
      level: 'fix',
      title: 'ご苦労様 is for people below you',
      seen: 'ご苦労様',
      why: 'To a superior or an outside person it sounds condescending, as if praising a subordinate.',
      better: 'お疲れ様です',
    });

  // Closing
  const hasClosing =
    /(よろしくお願い(いたします|致します|申し上げます|します)|お願い申し上げます|お願いいたします|お願い致します)/.test(
      body,
    );
  if (!hasClosing)
    add({
      id: 'closing-missing',
      level: 'fix',
      title: 'No closing phrase',
      seen: '(none found)',
      why: 'End the body with a closing request or thanks before the signature.',
      better: 'どうぞよろしくお願いいたします。',
    });
  else ok.push('Has a closing phrase');
  if (/よろしく(ね|！|。|$)/m.test(body) && !/よろしくお願い/.test(body))
    add({
      id: 'closing-casual',
      level: 'fix',
      title: 'Closing is too casual',
      seen: 'よろしく',
      why: '「よろしく」 alone is spoken among friends. Write the full phrase.',
      better: 'よろしくお願いいたします。',
    });

  // Signature
  const last = ls[ls.length - 1] ?? '';
  if (ls.length < 3 || last.length > 24 || /[。！？]$/.test(last))
    add({
      id: 'signature-missing',
      level: d.audience === 'external' ? 'fix' : 'note',
      title: 'No signature block at the end',
      seen: last.slice(0, 20) || '(empty)',
      why: 'Finish with your name (outside the company: company, department, name, contact). It is the last short line, with no full stop.',
      better: '山田 太郎',
    });
  else ok.push('Ends with a short signature line');

  // Plain / casual sentence endings
  const plain = sentences(body).filter((s) => !POLITE_END.test(s) && PLAIN_END.test(s) && !TITLES.test(s));
  if (plain.length)
    add({
      id: 'plain-form',
      level: 'fix',
      title: `Plain-form sentence${plain.length > 1 ? 's' : ''} in a polite email`,
      seen: plain.slice(0, 2).join(' / '),
      why: 'Business email is written in ます・です style throughout. Mixing in plain endings (だ, する, した, ない) sounds abrupt.',
      better: 'Change the ending to です／ます／ました／ません',
    });
  else if (sentences(body).length) ok.push('Sentence endings are polite');

  // Specific words
  const word = (re: RegExp, x: Omit<Finding, 'seen'>, only?: Audience[]) => {
    const m = all.match(re);
    if (m && (!only || only.includes(d.audience))) add({ ...x, seen: m[0] });
  };
  word(
    /了解(です|しました|いたしました|です！)?|りょうかい/,
    {
      id: 'ryokai',
      level: 'fix',
      title: '了解 is not for superiors or clients',
      why: 'It is heard as “understood, you may proceed”. Use 承知しました／承知いたしました (or かしこまりました to a client).',
      better: '承知いたしました',
    },
    ['superior', 'external'],
  );
  word(/ありがとう(?!ございま)/, {
    id: 'arigatou',
    level: 'fix',
    title: 'ありがとう is too short',
    why: 'In writing use ありがとうございます (and ありがとうございました for something finished).',
    better: 'ありがとうございます',
  });
  word(/(ごめん(なさい)?|すいません)/, {
    id: 'gomen',
    level: 'fix',
    title: 'Casual apology',
    why: 'In email apologise with 申し訳ございません／申し訳ありません (or 失礼いたしました for a small slip).',
    better: '申し訳ございません',
  });
  word(
    /すみません/,
    {
      id: 'sumimasen',
      level: 'note',
      title: 'すみません is mild for an apology to a client',
      why: 'Fine between colleagues. For a real delay or error, 申し訳ございません carries the right weight.',
      better: '申し訳ございません',
    },
    ['external'],
  );
  word(/(おっしゃられ|ご覧になられ|お見えになられ|お越しになられ|召し上がられ)/, {
    id: 'double-keigo',
    level: 'fix',
    title: 'Double honorific verb',
    why: 'The honorific is already in the verb (おっしゃる, ご覧になる). Adding られる stacks a second one, which is treated as wrong.',
    better: 'おっしゃいました／ご覧になりました',
  });
  word(/(拝見|拝読|伺い|申し上げ|いたし)(して)?ください/, {
    id: 'humble-for-other',
    level: 'fix',
    title: 'Humble verb used for the other person',
    why: 'Humble forms (拝見, 伺う, いたす) lower YOUR actions. To ask someone else to look or do something, use 見てください → ご覧ください／ご確認ください.',
    better: 'ご確認ください',
  });
  word(/ご(確認|連絡|検討|対応|返信)してください/, {
    id: 'go-shite-kudasai',
    level: 'note',
    title: 'ご〜してください',
    why: 'The usual polite request is ご〜ください (ご確認ください) or ご〜いただけますでしょうか.',
    better: 'ご確認ください',
  });
  word(/(お宅|あなた|そちらの会社|おたく)/, {
    id: 'address-company',
    level: 'fix',
    title: 'Wrong word for their company or person',
    why: 'Avoid あなた and お宅. Name the person with 様 and write 貴社 (御社 is the spoken form) for their company.',
    better: '貴社／〇〇様',
  });
  word(/御社/, {
    id: 'onsha',
    level: 'note',
    title: '御社 is spoken, 貴社 is written',
    why: 'In email and letters the written form 貴社 is the convention. Your own company is 弊社 (or 当社).',
    better: '貴社',
  });
  word(/(ちょっと|やっぱり|やっぱ|じゃあ|だけど|けど|でも、|なので、|あと、|とか)/, {
    id: 'casual-word',
    level: 'note',
    title: 'Spoken-style word',
    why: 'These are fine in speech. In an email prefer 少々／やはり／では／しかし／ただし／また／など.',
  });
  word(/[！!～〜]|[（(]笑[）)]|w{2,}|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, {
    id: 'decorations',
    level: 'fix',
    title: 'Exclamation marks, tildes, emoji or (笑)',
    why: 'They read as informal. Keep a business email plain: full stops (。) only.',
  });

  // Over-use of させていただく
  const n = (all.match(/させていただ/g) ?? []).length;
  if (n >= 3)
    add({
      id: 'sasete',
      level: 'note',
      title: `させていただく used ${n} times`,
      seen: 'させていただきます',
      why: 'It is for actions that depend on the other person’s permission or favour. Repeating it sounds over-humble; use いたします where no permission is involved.',
      better: '確認いたします',
    });

  // Layout
  if (body.length > 160 && !/\n\s*\n/.test(d.body))
    add({
      id: 'layout',
      level: 'note',
      title: 'One block of text',
      seen: `${body.length} characters`,
      why: 'Separate the greeting, the point, the request and the closing with a blank line. It is much easier to read on a phone.',
    });
  if (body.length > 700)
    add({
      id: 'long',
      level: 'note',
      title: 'Long email',
      seen: `${body.length} characters`,
      why: 'Business email puts the point first and stays short. Consider bullet lines (・) for several items.',
    });
  if (!body)
    return {
      findings: [
        { id: 'empty', level: 'fix', title: 'Nothing to check', seen: '', why: 'Write or paste your email body.' },
      ],
      passed: [],
    };
  return { findings: f, passed: ok };
}
