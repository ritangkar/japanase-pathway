/**
 * Guided email builder content. Each scenario has parts; each part has three options, exactly one fitting. Every
 * option explains why. Authored here, not reviewed by a native speaker (same status as the lessons).
 */
import type { Audience } from './emailRules';

export interface Option {
  ja: string;
  reading: string;
  ok: boolean;
  why: string;
}
export interface Part {
  id: 'subject' | 'address' | 'opening' | 'body' | 'closing';
  label: string;
  options: Option[];
}
export interface EmailScenario {
  id: string;
  title: string;
  audience: Audience;
  situation: string;
  parts: Part[];
}

const o = (ja: string, reading: string, ok: boolean, why: string): Option => ({ ja, reading, ok, why });

export const SCENARIOS: EmailScenario[] = [
  {
    id: 'review-request',
    title: 'Ask your manager to review a document',
    audience: 'superior',
    situation:
      'You are a developer. You finished a design document and need Tanaka-buchō, your department manager, to review it.',
    parts: [
      {
        id: 'subject',
        label: 'Subject',
        options: [
          o('設計書のご確認のお願い', 'せっけいしょのごかくにんのおねがい', true, 'Says what it is and what you want.'),
          o('お願い', 'おねがい', false, 'Too vague: nobody can tell what it is about or find it later.'),
          o('ちょっと見て', 'ちょっとみて', false, 'Casual and an order. Never use this to a manager.'),
        ],
      },
      {
        id: 'address',
        label: 'Address line',
        options: [
          o('田中部長', 'たなかぶちょう', true, 'Name plus job title is the normal form inside a company.'),
          o(
            '田中部長様',
            'たなかぶちょうさま',
            false,
            'Title and 様 together doubles the honorific. Use the title alone.',
          ),
          o('田中くん', 'たなかくん', false, 'くん is for juniors. Never for a superior.'),
        ],
      },
      {
        id: 'opening',
        label: 'Opening',
        options: [
          o(
            'お疲れ様です。開発チームの山田です。',
            'おつかれさまです。かいはつちーむのやまだです。',
            true,
            'The standard internal opening, then who you are.',
          ),
          o(
            'ご苦労様です。山田です。',
            'ごくろうさまです。やまだです。',
            false,
            'ご苦労様 is said to people below you. It sounds condescending to a manager.',
          ),
          o(
            'お世話になっております、山田だよ。',
            'おせわになっております、やまだだよ。',
            false,
            'お世話になっております is for outside the company, and だよ is casual.',
          ),
        ],
      },
      {
        id: 'body',
        label: 'Request',
        options: [
          o(
            '設計書を作成しましたので、ご確認いただけますでしょうか。',
            'せっけいしょをさくせいしましたので、ごかくにんいただけますでしょうか。',
            true,
            'Polite reason, then a softened request using the other person’s honorific action (ご確認いただく).',
          ),
          o(
            '設計書を拝見してください。',
            'せっけいしょをはいけんしてください。',
            false,
            '拝見 is humble: it lowers YOUR action. You cannot ask someone to 拝見. Use ご確認ください.',
          ),
          o(
            '設計書を作ったから、見てください。',
            'せっけいしょをつくったから、みてください。',
            false,
            'The plain-form reason (作ったから) is too blunt in writing, and 見てください is a direct instruction.',
          ),
        ],
      },
      {
        id: 'closing',
        label: 'Closing',
        options: [
          o(
            'お忙しいところ恐れ入りますが、どうぞよろしくお願いいたします。',
            'おいそがしいところおそれいりますが、どうぞよろしくおねがいいたします。',
            true,
            'Acknowledges their time, then the full closing phrase.',
          ),
          o('よろしく。', 'よろしく。', false, 'Far too short and casual for a manager.'),
          o(
            'お願いします！ では！',
            'おねがいします！ では！',
            false,
            'Exclamation marks and では！ make it sound chatty.',
          ),
        ],
      },
    ],
  },
  {
    id: 'delay-apology',
    title: 'Tell a client a delivery will be a day late',
    audience: 'external',
    situation:
      'You work at ABC Co. Your client, Sato-san at Sakura Shoji, expects a deliverable tomorrow. It will be one day late.',
    parts: [
      {
        id: 'subject',
        label: 'Subject',
        options: [
          o(
            '納期遅延のお詫び',
            'のうきちえんのおわび',
            true,
            'Names the topic and that it is an apology, so it is read quickly.',
          ),
          o('すみません', 'すみません', false, 'Says nothing about the matter, and a single casual word.'),
          o('遅れます！', 'おくれます！', false, 'Blunt and exclamatory, with no apology.'),
        ],
      },
      {
        id: 'address',
        label: 'Address line',
        options: [
          o(
            '株式会社さくら商事 佐藤様',
            'かぶしきがいしゃさくらしょうじ さとうさま',
            true,
            'Company, then name with 様: the standard form for an outside person.',
          ),
          o(
            'さくら商事の佐藤',
            'さくらしょうじのさとう',
            false,
            'No honorific. That is how you refer to your own side.',
          ),
          o(
            'さくら商事 佐藤さん',
            'さくらしょうじ さとうさん',
            false,
            'さん is too light for a client in writing. Use 様.',
          ),
        ],
      },
      {
        id: 'opening',
        label: 'Opening',
        options: [
          o(
            'いつもお世話になっております。ABC株式会社の山田です。',
            'いつもおせわになっております。えーびーしーかぶしきがいしゃのやまだです。',
            true,
            'The standard opening to an existing outside contact, then company and name.',
          ),
          o(
            'お疲れ様です。山田です。',
            'おつかれさまです。やまだです。',
            false,
            'お疲れ様です is for colleagues, not clients.',
          ),
          o(
            'はじめまして、突然すみません。',
            'はじめまして、とつぜんすみません。',
            false,
            'This is an ongoing relationship, so はじめまして is wrong.',
          ),
        ],
      },
      {
        id: 'body',
        label: 'The news',
        options: [
          o(
            'ご依頼の件ですが、確認に時間がかかっており、納期が一日遅れる見込みです。申し訳ございません。',
            'ごいらいのけんですが、かくにんにじかんがかかっており、のうきがいちにちおくれるみこみです。もうしわけございません。',
            true,
            'States the facts, the length of the delay and a proper apology.',
          ),
          o(
            'ご依頼の件は、確認にお時間がかかっており、お遅れになります。',
            'ごいらいのけんは、かくにんにおじかんがかかっており、おおくれになります。',
            false,
            'お〜になる raises the other person’s actions. Here it is applied to YOUR side’s delay. Humble or plain forms belong to your side.',
          ),
          o(
            'そちらの件、遅れそうです。ごめんなさい。',
            'そちらのけん、おくれそうです。ごめんなさい。',
            false,
            'ごめんなさい is a child’s or friend’s apology, and 遅れそう is vague.',
          ),
        ],
      },
      {
        id: 'closing',
        label: 'Closing',
        options: [
          o(
            'ご迷惑をおかけし、誠に申し訳ございません。何卒よろしくお願い申し上げます。',
            'ごめいわくをおかけし、まことにもうしわけございません。なにとぞよろしくおねがいもうしあげます。',
            true,
            'A second apology plus the formal 何卒…お願い申し上げます, suited to a client.',
          ),
          o('ま、よろしくね。', 'ま、よろしくね。', false, 'Casual and dismissive.'),
          o(
            '以上、了解です。',
            'いじょう、りょうかいです。',
            false,
            '了解 does not fit here, and nothing is being asked or confirmed.',
          ),
        ],
      },
    ],
  },
  {
    id: 'confirm-receipt',
    title: 'Confirm to your manager that you understood',
    audience: 'superior',
    situation: 'Tanaka-buchō sent next week’s schedule and asked you to confirm. You have read it and will follow it.',
    parts: [
      {
        id: 'subject',
        label: 'Subject',
        options: [
          o(
            'Re: 来週のスケジュールについて',
            'りー: らいしゅうのすけじゅーるについて',
            true,
            'A reply keeps the original subject, so the thread stays together.',
          ),
          o(
            '了解',
            'りょうかい',
            false,
            'Replace the subject with a one-word answer and the thread is lost; 了解 is also wrong for a manager.',
          ),
          o('', '', false, 'An empty subject is skipped or filtered.'),
        ],
      },
      {
        id: 'address',
        label: 'Address line',
        options: [
          o('田中部長', 'たなかぶちょう', true, 'Name plus title.'),
          o(
            '田中さん',
            'たなかさん',
            false,
            'さん is acceptable among peers but flat for a department manager in writing.',
          ),
          o('部長', 'ぶちょう', false, 'Title with no name is too curt in an email.'),
        ],
      },
      {
        id: 'opening',
        label: 'Opening',
        options: [
          o('お疲れ様です。山田です。', 'おつかれさまです。やまだです。', true, 'Standard internal opening.'),
          o('お世話になっております。', 'おせわになっております。', false, 'This is the outside-the-company greeting.'),
          o('やあ、山田です。', 'やあ、やまだです。', false, 'やあ is a casual spoken hello.'),
        ],
      },
      {
        id: 'body',
        label: 'Answer',
        options: [
          o(
            'スケジュールを確認いたしました。承知いたしました。',
            'すけじゅーるをかくにんいたしました。しょうちいたしました。',
            true,
            '承知いたしました is the correct “understood” to a superior; 確認いたしました is humble for your action.',
          ),
          o(
            'スケジュール、了解です。',
            'すけじゅーる、りょうかいです。',
            false,
            '了解 is used among equals or downward. To a superior use 承知しました.',
          ),
          o(
            'スケジュールを確認されました。',
            'すけじゅーるをかくにんされました。',
            false,
            '〜される raises the actor. It would mean the MANAGER confirmed it, not you.',
          ),
        ],
      },
      {
        id: 'closing',
        label: 'Closing',
        options: [
          o('どうぞよろしくお願いいたします。', 'どうぞよろしくおねがいいたします。', true, 'A clean, formal close.'),
          o(
            'ありがとう。',
            'ありがとう。',
            false,
            'In writing use ありがとうございます, and thanks is not the point here.',
          ),
          o('以上です！', 'いじょうです！', false, 'The exclamation mark is out of place.'),
        ],
      },
    ],
  },
  {
    id: 'reschedule',
    title: 'Ask a client to move a meeting',
    audience: 'external',
    situation:
      'Tomorrow’s meeting with Sato-san at Sakura Shoji clashes with something urgent. You ask to move it to next week.',
    parts: [
      {
        id: 'subject',
        label: 'Subject',
        options: [
          o(
            '打ち合わせ日程変更のお願い',
            'うちあわせにっていへんこうのおねがい',
            true,
            'Topic and request in one line.',
          ),
          o('明日の件', 'あしたのけん', false, 'Too vague, and “tomorrow” stops meaning anything after a day.'),
          o('すみません、行けません', 'すみません、いけません', false, 'Casual and abrupt.'),
        ],
      },
      {
        id: 'address',
        label: 'Address line',
        options: [
          o(
            '株式会社さくら商事 佐藤様',
            'かぶしきがいしゃさくらしょうじ さとうさま',
            true,
            'Company plus name plus 様.',
          ),
          o('佐藤', 'さとう', false, 'No honorific at all.'),
          o(
            'さくら商事 御中 佐藤様',
            'さくらしょうじ おんちゅう さとうさま',
            false,
            '御中 is for a company or department with no named person. With a named person use 様 only.',
          ),
        ],
      },
      {
        id: 'opening',
        label: 'Opening',
        options: [
          o(
            'いつもお世話になっております。ABC株式会社の山田です。',
            'いつもおせわになっております。えーびーしーかぶしきがいしゃのやまだです。',
            true,
            'The standard opening to a client.',
          ),
          o('お疲れ様です。山田です。', 'おつかれさまです。やまだです。', false, 'Internal greeting.'),
          o(
            'こんにちは！山田です。',
            'こんにちは！やまだです。',
            false,
            'こんにちは with ！ is too casual for business email.',
          ),
        ],
      },
      {
        id: 'body',
        label: 'The request',
        options: [
          o(
            '恐れ入りますが、明日の打ち合わせを来週に変更していただくことは可能でしょうか。',
            'おそれいりますが、あしたのうちあわせをらいしゅうにへんこうしていただくことはかのうでしょうか。',
            true,
            'Cushioned (恐れ入りますが) and asks whether it is possible, rather than telling them.',
          ),
          o(
            '明日は行けないので、来週にして。',
            'あしたはいけないので、らいしゅうにして。',
            false,
            'A plain-form command, and 行けない is plain.',
          ),
          o(
            '明日の打ち合わせを来週に変更させてくださいませんか。',
            'あしたのうちあわせをらいしゅうにへんこうさせてくださいませんか。',
            false,
            '〜させてください asks permission to do it yourself, but the move needs THEIR agreement. Ask them to change it.',
          ),
        ],
      },
      {
        id: 'closing',
        label: 'Closing',
        options: [
          o(
            '急なお願いで申し訳ございません。何卒よろしくお願い申し上げます。',
            'きゅうなおねがいでもうしわけございません。なにとぞよろしくおねがいもうしあげます。',
            true,
            'Apologises for the short notice and closes formally.',
          ),
          o('よろしく。', 'よろしく。', false, 'Far too short for a client.'),
          o('ご苦労様でした。', 'ごくろうさまでした。', false, 'Said to those below you; wrong to a client.'),
        ],
      },
    ],
  },
];

export const SIGNATURE: Record<Audience, (name: string) => string> = {
  superior: (n) => n,
  peer: (n) => n,
  external: (n) => `ABC株式会社\n開発部\n${n}`,
};

/** Joins the chosen options into one email. Part ids missing from `picks` are left out. */
export function assemble(s: EmailScenario, picks: Record<string, number>, name: string) {
  const text = (id: Part['id']) => {
    const p = s.parts.find((x) => x.id === id);
    const i = picks[id];
    return p && i !== undefined ? (p.options[i]?.ja ?? '') : '';
  };
  const body = [
    text('address'),
    '',
    text('opening'),
    '',
    text('body'),
    '',
    text('closing'),
    '',
    SIGNATURE[s.audience](name || '山田'),
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
  return { subject: text('subject'), body };
}
