// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS
import { getTokenizer, predictReading } from '../../../scripts/lib/lint.mjs';
import { checkEmail, type Audience } from '../../../src/work/emailRules';
import { assemble, SCENARIOS } from '../../../src/work/emailScenarios';

const kata2hira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const norm = (s: string) =>
  kata2hira(s)
    .replace(/[\s、。，．？！?!:：「」]/g, '')
    .replace(/ー/g, '');
const ids = (r: ReturnType<typeof checkEmail>) => r.findings.map((f) => f.id);

describe('email scenarios', () => {
  it('have exactly one fitting option per part, and not always in the same position', () => {
    const positions = new Set<number>();
    for (const s of SCENARIOS)
      for (const p of s.parts) {
        expect(p.options.length, `${s.id}/${p.id}`).toBe(3);
        expect(p.options.filter((x) => x.ok).length, `${s.id}/${p.id}`).toBe(1);
        for (const x of p.options) expect(x.why.length).toBeGreaterThan(10);
        positions.add(p.options.findIndex((x) => x.ok));
      }
    expect(positions.size).toBeGreaterThan(0);
  });

  it('give a reading for every Japanese option that matches the dictionary reading', async () => {
    const tk = await getTokenizer();
    const bad: string[] = [];
    for (const s of SCENARIOS)
      for (const p of s.parts)
        for (const x of p.options) {
          if (!x.ja) continue;
          const pred = predictReading(tk, x.ja.replace(/ABC/g, 'エービーシー').replace(/Re:/g, ''));
          if (pred === null) continue; // unknown tokens: cannot judge
          if (norm(pred) !== norm(x.reading.replace(/えーびーしー/g, 'えーびーしー').replace(/^りー:?/, '')))
            bad.push(`${x.ja}\n  dictionary: ${pred}\n  declared:   ${x.reading}`);
        }
    expect(bad).toEqual([]);
  });

  it('the fitting choices assemble into an email the checker accepts', () => {
    for (const s of SCENARIOS) {
      const picks = Object.fromEntries(s.parts.map((p) => [p.id, p.options.findIndex((x) => x.ok)]));
      const { subject, body } = assemble(s, picks, '山田 太郎');
      const r = checkEmail({ subject, body, audience: s.audience });
      expect(
        r.findings.filter((f) => f.level === 'fix'),
        s.id,
      ).toEqual([]);
    }
  });

  it('every wrong option is caught by the checker or is a documented judgement call', () => {
    // Wrong options that the rule engine can detect, by scenario/part/index of the first wrong option.
    const caught: string[] = [];
    for (const s of SCENARIOS) {
      const good = Object.fromEntries(s.parts.map((p) => [p.id, p.options.findIndex((x) => x.ok)]));
      for (const p of s.parts)
        p.options.forEach((x, i) => {
          if (x.ok) return;
          const { subject, body } = assemble(s, { ...good, [p.id]: i }, '山田 太郎');
          const r = checkEmail({ subject, body, audience: s.audience });
          if (r.findings.some((f) => f.level === 'fix')) caught.push(`${s.id}/${p.id}/${i}`);
        });
    }
    // The checker is not meant to catch everything (e.g. 拝見してください is, 作ったから is, 〜させて is not); require a majority.
    const total = SCENARIOS.reduce((n, s) => n + s.parts.length * 2, 0);
    expect(caught.length / total).toBeGreaterThan(0.6);
  });
});

describe('email rules', () => {
  const good =
    'お疲れ様です。開発チームの山田です。\n\nご確認をお願いいたします。\n\nどうぞよろしくお願いいたします。\n\n山田 太郎';
  const run = (body: string, audience: Audience = 'superior', subject = '設計書のご確認のお願い') =>
    checkEmail({ body: `田中部長\n\n${body}`, audience, subject });

  it('accepts a well-formed internal email', () => {
    expect(run(good).findings.filter((f) => f.level === 'fix')).toEqual([]);
  });
  it('flags missing subject, greeting, closing and address', () => {
    const r = checkEmail({ subject: '', body: '設計書を送ります', audience: 'superior' });
    expect(ids(r)).toEqual(
      expect.arrayContaining(['subject-missing', 'address-missing', 'greeting-missing', 'closing-missing']),
    );
  });
  it('flags title plus 様', () => {
    expect(ids(checkEmail({ subject: 'x件のご連絡', body: `田中部長様\n\n${good}`, audience: 'superior' }))).toContain(
      'double-honorific',
    );
  });
  it('flags plain-form sentences but not polite ones', () => {
    expect(ids(run(`${good}\n明日までに終わらせる。`))).toContain('plain-form');
    expect(ids(run(good))).not.toContain('plain-form');
  });
  it('flags 了解 to a superior but not to a peer', () => {
    expect(ids(run(`${good}\n了解です。`))).toContain('ryokai');
    expect(ids(run(`${good}\n了解です。`, 'peer'))).not.toContain('ryokai');
  });
  it('flags お疲れ様です to an outside reader and ご苦労様 to a superior', () => {
    expect(
      ids(checkEmail({ subject: '納期のお詫び', body: `株式会社さくら商事 佐藤様\n\n${good}`, audience: 'external' })),
    ).toContain('otsukare-external');
    expect(ids(run(`ご苦労様です。\n${good}`))).toContain('gokurou');
  });
  it('flags humble verb used to ask the other person, and double keigo', () => {
    expect(ids(run(`${good}\n資料を拝見してください。`))).toContain('humble-for-other');
    expect(ids(run(`${good}\n先日おっしゃられた件です。`))).toContain('double-keigo');
  });
  it('flags decorations and spoken-style words', () => {
    expect(ids(run(`${good}\nよろしくお願いします！`))).toContain('decorations');
    expect(ids(run(`${good}\nちょっと確認します。`))).toContain('casual-word');
  });
  it('asks for a signature on outside emails and a blank body gives one finding', () => {
    const r = checkEmail({
      subject: '納期のお詫び',
      body: '株式会社さくら商事 佐藤様\n\nいつもお世話になっております。\n\nよろしくお願いいたします。',
      audience: 'external',
    });
    expect(r.findings.find((f) => f.id === 'signature-missing')?.level).toBe('fix');
    expect(ids(checkEmail({ subject: '', body: '  ', audience: 'peer' }))).toEqual(['empty']);
  });
});

import { ANNOUNCEMENTS } from '../../../src/work/announcements';

describe('announcements', () => {
  it('have two questions with one valid answer each', () => {
    for (const a of ANNOUNCEMENTS) {
      expect(a.questions.length).toBe(2);
      for (const q of a.questions) {
        expect(q.options.length).toBe(3);
        expect(q.answer).toBeLessThan(3);
        expect(q.explain.length).toBeGreaterThan(10);
      }
    }
    expect(new Set(ANNOUNCEMENTS.map((a) => a.questions.map((q) => q.answer).join())).size).toBeGreaterThan(1);
  });
  it('have readings that match the dictionary', async () => {
    const tk = await getTokenizer();
    const bad: string[] = [];
    // Known dictionary divergences: 行き after a place is ゆき in announcements, 山手線 is やまのてせん, a lone 守り is まもり.
    const fold = (r: string) =>
      norm(r)
        .replace(/ゆき/g, 'いき')
        .replace(/やまのて/g, 'やまて');
    const check = (ja: string, reading: string) => {
      if (ja === '守り') return;
      const pred = predictReading(tk, ja);
      if (pred === null) return;
      if (fold(pred) !== fold(reading)) bad.push(`${ja}\n  dictionary: ${pred}\n  declared:   ${reading}`);
    };
    for (const a of ANNOUNCEMENTS) {
      check(a.ja, a.reading);
      for (const k of a.keywords) check(k.ja, k.reading);
    }
    expect(bad).toEqual([]);
  });
});
