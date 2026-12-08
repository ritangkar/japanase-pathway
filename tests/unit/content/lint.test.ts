// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS
import { lintContent } from '../../../scripts/lib/lint.mjs';
// @ts-expect-error plain JS
import { validContent } from '../../fixtures/content/valid.mjs';
// @ts-expect-error plain JS
import { textHash } from '../../../scripts/lib/util.mjs';

type C = ReturnType<typeof validContent>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lint = (mut?: (c: any) => void) => {
  const c: C = validContent();
  mut?.(c);
  return lintContent(c) as Promise<{ errors: string[]; warnings: string[] }>;
};
const expectError = async (mut: (c: C) => void, re: RegExp) => {
  const { errors } = await lint(mut);
  expect(errors.join('\n')).toMatch(re);
};
const scene = (c: C) => c.packs[0].scenes[0];
const turn = (c: C, id: string) => scene(c).dialogues[0].turns.find((t: { id: string }) => t.id === id);

describe('content linter', () => {
  it('accepts the valid sample pack', async () => {
    const r = await lint();
    expect(r.errors).toEqual([]);
  });

  it('rejects schema violations', async () => {
    await expectError((c) => delete c.vocab[0].category, /vocabulary schema.*category/);
    await expectError((c) => (c.vocab[0].reading = 'deguchi'), /vocabulary schema.*reading.*pattern/);
    await expectError((c) => (c.packs[0].exercises[0].type = 'nonsense'), /exercise schema/);
  });

  it('rejects unresolved references', async () => {
    await expectError((c) => c.packs[0].scenes[0].practise.push('ex:missing'), /unresolved reference "ex:missing"/);
    await expectError((c) => (c.vocab[0].confusables = ['vocab:nope']), /unresolved reference "vocab:nope"/);
    await expectError((c) => (c.packs[0].scenes[0].explore.image = 'img:nope'), /unresolved image "img:nope"/);
  });

  it('enforces traceability', async () => {
    await expectError((c) => (c.vocab[0].trace.destination = 'D999'), /not in the curriculum/);
    await expectError((c) => (c.vocab[0].trace.chapter = 'CH02'), /does not match D101's chapter CH01/);
    await expectError((c) => (c.vocab[0].trace.scenarios = ['sc:D102']), /has no authored scene/);
    await expectError((c) => (c.vocab[0].trace.exercises = ['ex:D101-iriguchi']), /does not target this item/);
    await expectError((c) => (c.grammar[0].firstScene = 'D102'), /differs from curriculum/);
    await expectError((c) => (c.vocab[0].reviewStatus = 'reviewed'), /without a recorded reviewer/);
  });

  it('checks readings against the analyser', async () => {
    await expectError((c) => (c.vocab[1].reading = 'でぐち'), /reading "でぐち" does not match "入口"/);
    await expectError((c) => (turn(c, 't2').reading = 'こちらです。'), /does not match "あちらです。"/);
    await expectError((c) => (c.sentences[0].reading = 'ここはしゅっこうです。'), /does not match/);
  });

  it('accepts a documented analyser override, only when it matches the analyser', async () => {
    await expectError((c) => (c.vocab[0].readingOverride.analyser = 'ちがう'), /does not match "出口"/);
    await expectError((c) => delete c.vocab[0].readingOverride, /does not match "出口"/);
  });

  it('checks register consistency', async () => {
    await expectError((c) => (turn(c, 't2').register = 'casual'), /tagged casual but contains a polite/);
    await expectError((c) => (turn(c, 't2').ja = 'あちらだ。'), /tagged polite but contains a plain-form/);
    await expectError((c) => delete turn(c, 't2').register, /no register tag/);
    await expectError((c) => (turn(c, 't2').ja = 'あちらです。あちらだ。'), /mixes polite and plain/);
  });

  it('checks exercise answers and distractors', async () => {
    await expectError((c) => (c.packs[0].exercises[0].answer = [9]), /answer index 9 is out of range/);
    await expectError((c) => (c.packs[0].exercises[0].options[1] = '出口'), /duplicate options/);
    await expectError((c) => delete c.packs[0].exercises[0].distractorRule, /needs a distractorRule/);
    await expectError((c) => (c.vocab[1].category = 'food'), /same-category violated/);
    await expectError((c) => delete c.packs[0].exercises[4].distractorNote, /manual.*needs a distractorNote/);
    await expectError(
      (c) => (c.packs[0].exercises[0].options = ['出口', '入口', 'こんにちは']),
      /same-category: every option must be a known vocabulary surface/,
    );
  });

  it('checks dialogue branching', async () => {
    await expectError((c) => (turn(c, 't1').choices[1].next = 't9'), /missing turn "t9"/);
    await expectError((c) => (turn(c, 't1').choices[1].next = 't2'), /no retry path back to t1/);
    await expectError((c) => (turn(c, 't1').choices[0].correct = false), /no correct choice/);
    await expectError((c) => (turn(c, 't1').choices[1].consequence = ' '), /no consequence/);
    await expectError(
      (c) =>
        scene(c).dialogues[0].turns.push({
          id: 'orphan',
          speaker: 'staff',
          ja: 'はい。',
          register: 'polite',
          end: true,
        }),
      /unreachable/,
    );
  });

  it('only allows kanji that have been taught', async () => {
    await expectError((c) => (turn(c, 't2').ja = '右です。'), /kanji "右" is not taught by D101/);
  });

  it('verifies audio text hashes', async () => {
    await expectError((c) => (turn(c, 't2').ja = 'こちらです。'), /textHash does not match/);
    await expectError((c) => (c.audio.clips[0].textHash = textHash('別のテキスト')), /textHash does not match/);
    await expectError((c) => (turn(c, 't2').audio = 'aud:missing'), /not in audio-manifest/);
  });

  it('requires a remap when a published id disappears', async () => {
    await expectError((c) => (c.registry.ids = ['vocab:gone']), /no entry in remap\.json/);
    const r = await lint((c) => {
      c.registry.ids = ['vocab:gone'];
      c.remap.remap = { 'vocab:gone': 'vocab:deguchi' };
    });
    expect(r.errors).toEqual([]);
    await expectError((c) => (c.remap.remap = { 'vocab:a': 'vocab:zzz' }), /remap target "vocab:zzz" does not exist/);
  });

  it('rejects duplicate ids', async () => {
    await expectError((c) => c.vocab.push(structuredClone(c.vocab[0])), /duplicate id/);
  });
});
