// Content linter. Pure over an in-memory content object (see util.loadContent) so broken fixtures are testable.
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { KANJI_RE, nfc, normKana, textHash } from './util.mjs';

const require = createRequire(import.meta.url);
const SCHEMA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'content', 'schema');

let ajvPromise;
async function getAjv() {
  ajvPromise ??= (async () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);
    const files = ['defs', 'vocabulary', 'kanji', 'grammar', 'sentence', 'exercise', 'scene', 'manifests'];
    for (const f of files) ajv.addSchema(JSON.parse(await readFile(join(SCHEMA_DIR, `${f}.schema.json`), 'utf8')));
    return ajv;
  })();
  return ajvPromise;
}

let tokenizerPromise;
export function getTokenizer() {
  tokenizerPromise ??= new Promise((resolve, reject) => {
    const kuromoji = require('kuromoji');
    kuromoji
      .builder({ dicPath: join(dirname(require.resolve('kuromoji/package.json')), 'dict') })
      .build((e, t) => (e ? reject(e) : resolve(t)));
  });
  return tokenizerPromise;
}

/** Hiragana reading of a Japanese string as predicted by kuromoji (IPAdic). Returns null when unknown tokens make it unreliable. */
export function predictReading(tokenizer, text) {
  let out = '';
  for (const t of tokenizer.tokenize(text)) {
    const r =
      t.reading && t.reading !== '*'
        ? t.reading
        : /^[぀-ヿ]+$/.test(t.surface_form)
          ? t.surface_form
          : /^[\s、。，．？！?!「」『』（）()…〜~・]+$/.test(t.surface_form)
            ? ''
            : null;
    if (r === null) return null;
    out += r;
  }
  return normKana(out);
}

const PLAIN_END = new Set(['だ', 'だった', 'ない', 'なかった', 'た', 'じゃない', 'ではない', 'である']);
/** Sentence-level politeness: 'polite' | 'plain' | 'unknown'. Uses the last meaningful token. */
export function sentenceStyle(tokenizer, sentence) {
  const toks = tokenizer.tokenize(sentence).filter((t) => t.pos !== '記号');
  while (
    toks.length &&
    toks[toks.length - 1].pos === '助詞' &&
    ['か', 'ね', 'よ', 'わ', 'な', 'ぞ', 'さ', 'ぜ', 'の'].includes(toks[toks.length - 1].surface_form)
  )
    toks.pop();
  const last = toks[toks.length - 1];
  if (!last) return 'unknown';
  if (last.surface_form === 'た' && toks.length > 1 && ['まし', 'でし'].includes(toks[toks.length - 2].surface_form))
    return 'polite';
  const polite = [
    'です',
    'でした',
    'でしょう',
    'ます',
    'ました',
    'ません',
    'ましょう',
    'ませ',
    'まし',
    'ください',
    'ございます',
    'ありません',
    'いたします',
    'ください',
  ];
  if (last.pos === '助動詞' && (polite.includes(last.surface_form) || polite.includes(last.basic_form)))
    return 'polite';
  if (last.surface_form === 'ください' || last.basic_form === 'くださる') return 'polite';
  if (
    last.pos === '助動詞' &&
    (PLAIN_END.has(last.surface_form) || last.basic_form === 'だ' || last.basic_form === 'ない')
  )
    return 'plain';
  if (last.pos === '動詞' && last.conjugated_form === '基本形') return 'plain';
  if (last.pos === '助動詞' && last.basic_form === 'た') return 'plain';
  return 'unknown';
}

/** Every place content references an audio clip, with the text that clip must speak. */
export function collectAudioRefs(c) {
  const out = [];
  const add = (where, id, text) => id && out.push({ where, id, text });
  for (const v of c.vocab) for (const a of v.audio ?? []) add(v.id, a, v.surface);
  for (const s of c.sentences) add(s.id, s.audio, s.ja);
  for (const p of c.packs)
    for (const sc of p.scenes ?? []) {
      for (const d of sc.dialogues ?? []) for (const t of d.turns) add(`${sc.id}/${t.id}`, t.audio, t.ja);
      for (const l of sc.listen ?? []) add(`${sc.id}/listen/${l.id}`, l.audio, l.ja);
    }
  for (const p of c.packs) for (const e of p.exercises ?? []) add(e.id, e.prompt?.audio, e.prompt?.tts);
  return out;
}

const CHOICE_TYPES = new Set([
  'image-recognition',
  'audio-recognition',
  'listening-discrimination',
  'response-selection',
  'sign-reading',
]);
const levenshtein = (a, b) => {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
};

export async function lintContent(c, { checkReadings = true } = {}) {
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
  const ajv = await getAjv();
  const validate = (name, schemaRef, obj, where) => {
    const v = ajv.getSchema(schemaRef);
    if (!v(obj))
      for (const e of v.errors)
        err(
          where,
          `${name} schema: ${e.instancePath || '/'} ${e.message}${e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : ''}`,
        );
  };

  // ---- 1. schema validity
  c.vocab.forEach((v, i) =>
    validate('vocabulary', 'https://nihon-journey/schema/vocabulary.json', v, v.id ?? `vocab[${i}]`),
  );
  c.kanji.forEach((k, i) => validate('kanji', 'https://nihon-journey/schema/kanji.json', k, k.id ?? `kanji[${i}]`));
  c.grammar.forEach((g, i) =>
    validate('grammar', 'https://nihon-journey/schema/grammar.json', g, g.id ?? `grammar[${i}]`),
  );
  c.sentences.forEach((s, i) =>
    validate('sentence', 'https://nihon-journey/schema/sentence.json', s, s.id ?? `sentence[${i}]`),
  );
  validate(
    'audio manifest',
    'https://nihon-journey/schema/manifests.json#/$defs/audioManifest',
    c.audio,
    'audio-manifest.json',
  );
  validate(
    'image manifest',
    'https://nihon-journey/schema/manifests.json#/$defs/imageManifest',
    c.images,
    'image-manifest.json',
  );
  validate('remap', 'https://nihon-journey/schema/manifests.json#/$defs/remap', c.remap, 'remap.json');
  for (const p of c.packs) {
    const src = Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'dir' && k !== 'file'));
    validate('pack', 'https://nihon-journey/schema/manifests.json#/$defs/packSource', src, `pack ${p.packId ?? p.dir}`);
    (p.scenes ?? []).forEach((s) =>
      validate('scene', 'https://nihon-journey/schema/scene.json', s, s.id ?? `scene in ${p.packId}`),
    );
    (p.exercises ?? []).forEach((e) =>
      validate('exercise', 'https://nihon-journey/schema/exercise.json', e, e.id ?? `exercise in ${p.packId}`),
    );
  }

  const scenes = c.packs.flatMap((p) => (p.scenes ?? []).map((s) => ({ ...s, _pack: p.packId })));
  const exercises = c.packs.flatMap((p) => p.exercises ?? []);
  const items = [...c.vocab, ...c.kanji, ...c.grammar];

  // ---- duplicate ids
  const seen = new Map();
  for (const x of [...items, ...c.sentences, ...exercises, ...scenes]) {
    if (!x.id) continue;
    if (seen.has(x.id)) err(x.id, 'duplicate id');
    seen.set(x.id, x);
  }
  const byId = (id) => seen.get(id);
  const vocabBySurface = new Map(c.vocab.map((v) => [v.surface, v]));

  // ---- 2. reference resolution
  const need = (where, id, kind) => {
    if (!id) return;
    const x = byId(id);
    if (!x) err(where, `unresolved reference "${id}"`);
    else if (kind && !id.startsWith(kind)) err(where, `"${id}" is not a ${kind} id`);
  };
  const imageIds = new Set(c.images.images.map((i) => i.id));
  const needImage = (where, id) =>
    id && !imageIds.has(id) && err(where, `unresolved image "${id}" (not in image-manifest.json)`);
  for (const v of c.vocab) {
    v.confusables?.forEach((x) => need(v.id, x, 'vocab:'));
    needImage(v.id, v.image);
  }
  for (const k of c.kanji) k.examples?.forEach((e) => need(k.id, e.vocab, 'vocab:'));
  for (const g of c.grammar) g.examples?.forEach((s) => need(g.id, s, 'sent:'));
  for (const e of exercises) {
    e.targets?.forEach((t) => need(e.id, t));
    needImage(e.id, e.prompt?.image);
  }
  for (const s of scenes) {
    s.practise?.forEach((x) => need(s.id, x, 'ex:'));
    s.observe?.forEach((x) => need(s.id, x, 'vocab:'));
    s.retain?.forEach((x) => need(s.id, x));
    s.mastery?.requiredItems?.forEach((x) => need(s.id, x));
    s.explore?.hotspots?.forEach((h) => need(`${s.id} hotspot ${h.id}`, h.vocab, 'vocab:'));
    needImage(s.id, s.explore?.image);
    if (!s.id?.endsWith(s.destination)) err(s.id, `scene id does not match destination ${s.destination}`);
  }

  // ---- 3. traceability
  const refDest = new Map(c.reference.destinations.map((d, i) => [d.id, { ...d, order: i }]));
  // Professional modules sit where their unlocking chapter gate sits, so they may use only what that chapter has taught.
  for (const m of c.reference.professional?.modules ?? []) {
    const ch = c.reference.chapters.find((x) => x.gate === m.gate);
    const last = ch?.destinations.at(-1);
    refDest.set(m.id, { id: m.id, chapter: 'CHP', order: (refDest.get(last)?.order ?? 0) + 0.5 });
  }
  const destOrder = (d) => refDest.get(d)?.order ?? Infinity;
  const sceneById = new Map(scenes.map((s) => [s.id, s]));
  for (const it of items) {
    const t = it.trace;
    if (!t) continue; // schema already reported
    const d = refDest.get(t.destination);
    if (!d) err(it.id, `trace.destination "${t.destination}" is not in the curriculum`);
    else if (d.chapter !== t.chapter)
      err(it.id, `trace.chapter ${t.chapter} does not match ${t.destination}'s chapter ${d.chapter}`);
    for (const sc of t.scenarios ?? []) {
      const s = sceneById.get(sc);
      if (!s) err(it.id, `trace scenario "${sc}" has no authored scene`);
      else if (s.destination !== t.destination)
        err(it.id, `trace scenario ${sc} belongs to ${s.destination}, not ${t.destination}`);
    }
    for (const ex of t.exercises ?? []) {
      const e = byId(ex);
      if (!e) err(it.id, `trace exercise "${ex}" does not exist`);
      else if (!e.targets?.includes(it.id)) err(it.id, `trace exercise "${ex}" does not target this item`);
    }
    if (it.reviewStatus === 'reviewed' && !it.reviewedBy)
      err(it.id, 'reviewStatus "reviewed" without a recorded reviewer');
  }
  for (const g of c.grammar) {
    const ref = c.reference.grammarPoints.find((p) => `grammar:${p.id}` === g.id);
    if (!ref) err(g.id, 'not a grammar point in the curriculum reference');
    else {
      const moved = c.reference.amendments?.grammarFirstScene?.[ref.id];
      if ((moved?.to ?? ref.firstScene) !== g.firstScene)
        err(g.id, `firstScene ${g.firstScene} differs from curriculum (${moved?.to ?? ref.firstScene})`);
      if (g.trace && g.trace.destination !== g.firstScene)
        err(g.id, `trace.destination ${g.trace.destination} must equal firstScene ${g.firstScene}`);
    }
  }

  // ---- exercises: answer unambiguity and distractors
  for (const e of exercises) {
    const w = e.id;
    const opts = e.options;
    if (CHOICE_TYPES.has(e.type) && !opts) err(w, `type ${e.type} needs options`);
    if (opts) {
      const norm = opts.map((o) => nfc(o).trim());
      if (new Set(norm).size !== norm.length) err(w, 'duplicate options make the answer ambiguous');
      if (e.type === 'matching') {
        const l = opts.map((o) => o.split('|')[0]);
        const r = opts.map((o) => o.split('|')[1]);
        if (opts.some((o) => o.split('|').length !== 2)) err(w, 'matching options must be "left|right"');
        else if (new Set(l).size !== l.length || new Set(r).size !== r.length)
          err(w, 'matching pairs are not one-to-one');
      } else if (e.type === 'sentence-building') {
        for (const a of e.answer) if (!opts.includes(a)) err(w, `answer token "${a}" is not in the word bank`);
      } else {
        for (const a of e.answer) {
          if (!Number.isInteger(a) || a < 0 || a >= opts.length) err(w, `answer index ${a} is out of range`);
        }
        if (new Set(e.answer).size !== e.answer.length) err(w, 'duplicate answer indices');
        if (e.answer.length >= opts.length) err(w, 'every option is correct');
      }
    } else {
      if (e.answer.some((a) => typeof a !== 'string' || !a.trim()))
        err(w, 'free-input answers must be non-empty strings');
      const all = [...e.answer, ...(e.acceptedAnswers ?? [])].map((a) => nfc(String(a)));
      if (new Set(all).size !== all.length) err(w, 'duplicate entries in answer/acceptedAnswers');
    }
    if (opts && !['matching', 'sentence-building'].includes(e.type)) {
      if (!e.distractorRule) err(w, 'choice exercise needs a distractorRule');
      const correct = new Set(e.answer);
      const answerOpts = opts.filter((_, i) => correct.has(i));
      const wrongOpts = opts.filter((_, i) => !correct.has(i));
      if (e.distractorRule === 'manual' && !e.distractorNote) err(w, 'distractorRule "manual" needs a distractorNote');
      if (e.distractorRule === 'same-category') {
        const cats = [...answerOpts, ...wrongOpts].map((o) => vocabBySurface.get(o)?.category);
        if (cats.some((x) => x === undefined))
          err(w, 'same-category: every option must be a known vocabulary surface so categories can be checked');
        else if (new Set(cats).size > 1)
          err(w, `same-category violated: options span categories ${[...new Set(cats)].join(', ')}`);
      }
      if (e.distractorRule === 'similar-sound') {
        const rd = (o) => normKana(vocabBySurface.get(o)?.reading ?? o);
        for (const a of answerOpts)
          for (const x of wrongOpts)
            if (levenshtein(rd(a), rd(x)) > 3) err(w, `similar-sound: "${x}" is not close in sound to "${a}"`);
      }
      if (e.distractorRule === 'similar-shape' && !e.distractorNote)
        err(w, 'similar-shape needs a distractorNote naming the shared shape');
    }
    if (['audio-recognition', 'listening-discrimination'].includes(e.type) && !e.prompt?.audio && !e.prompt?.tts)
      err(w, `${e.type} needs prompt.audio or prompt.tts`);
    if (e.type === 'image-recognition' && !e.prompt?.image) err(w, 'image-recognition needs prompt.image');
  }

  // ---- mastery needs a listening task and a reading task (M-DEFAULT): every scene's practice must offer both
  const LISTEN_T = new Set(['audio-recognition', 'listening-discrimination']);
  const READ_T = new Set(['sign-reading', 'cloze']);
  for (const s of scenes) {
    const types = (s.practise ?? []).map((id) => byId(id)?.type);
    if (!types.some((t) => LISTEN_T.has(t)))
      err(s.id, 'practise has no listening exercise (audio-recognition or listening-discrimination)');
    if (!types.some((t) => READ_T.has(t))) err(s.id, 'practise has no reading exercise (sign-reading or cloze)');
  }

  // ---- dialogue graphs
  for (const s of scenes) {
    for (const d of s.dialogues ?? []) {
      const w = `${s.id}/${d.id}`;
      const turns = new Map(d.turns.map((t) => [t.id, t]));
      if (!turns.has(d.start)) err(w, `start turn "${d.start}" does not exist`);
      const succ = (t) => (t.choices ? t.choices.map((x) => x.next) : t.next ? [t.next] : []);
      for (const t of d.turns) {
        for (const n of succ(t)) if (!turns.has(n)) err(w, `turn ${t.id} points to missing turn "${n}"`);
        if (t.choices) {
          if (!t.choices.some((x) => x.correct)) err(w, `turn ${t.id} has no correct choice`);
          if (t.choices.every((x) => x.correct))
            warn(w, `turn ${t.id}: all choices are correct (no consequence branch)`);
        } else {
          if (!t.ja) err(w, `turn ${t.id} has neither text nor choices`);
          if (!t.end && !t.next) err(w, `turn ${t.id} has no next and is not an end`);
        }
      }
      const reach = (from) => {
        const seenT = new Set();
        const stack = [from];
        while (stack.length) {
          const x = stack.pop();
          if (seenT.has(x) || !turns.has(x)) continue;
          seenT.add(x);
          stack.push(...succ(turns.get(x)));
        }
        return seenT;
      };
      const fromStart = reach(d.start);
      for (const t of d.turns) if (!fromStart.has(t.id)) err(w, `turn ${t.id} is unreachable`);
      if (![...fromStart].some((id) => turns.get(id).end)) err(w, 'no end turn is reachable');
      for (const t of d.turns.filter((x) => x.choices))
        for (const ch of t.choices.filter((x) => !x.correct)) {
          if (!reach(ch.next).has(t.id)) err(w, `wrong choice ${t.id}/${ch.id} has no retry path back to ${t.id}`);
          if (!ch.consequence?.trim()) err(w, `wrong choice ${t.id}/${ch.id} has no consequence`);
        }
    }
  }

  // ---- 4/5. readings and register (needs the tokenizer)
  let tk = null;
  if (checkReadings) tk = await getTokenizer();
  const textsWithReading = []; // {where, ja, reading, override}
  for (const v of c.vocab)
    textsWithReading.push({ where: v.id, ja: v.surface, reading: v.reading, override: v.readingOverride });
  for (const s of c.sentences) textsWithReading.push({ where: s.id, ja: s.ja, reading: s.reading });
  for (const s of scenes) {
    for (const d of s.dialogues ?? [])
      for (const t of d.turns) {
        if (t.ja) textsWithReading.push({ where: `${s.id}/${d.id}/${t.id}`, ja: t.ja, reading: t.reading });
        for (const ch of t.choices ?? [])
          textsWithReading.push({ where: `${s.id}/${d.id}/${t.id}/${ch.id}`, ja: ch.ja, reading: ch.reading });
      }
    for (const l of s.listen ?? [])
      textsWithReading.push({ where: `${s.id}/listen/${l.id}`, ja: l.ja, reading: l.reading });
  }
  // A vocabulary item's declared reading override also applies wherever that word appears in a longer text, so the
  // analyser's known misreading of the word is not reported again for every sentence that uses it.
  const overridden = c.vocab.filter((v) => v.readingOverride).sort((a, b) => b.surface.length - a.surface.length);
  const withDeclaredReadings = (ja, own) =>
    own ? ja : overridden.reduce((t, v) => t.split(v.surface).join(v.reading), ja);
  let overrides = 0;
  if (tk) {
    for (const x of textsWithReading) {
      if (!x.reading) {
        if (/[一-鿿]/.test(x.ja)) err(x.where, 'text with kanji has no reading');
        continue;
      }
      const pred = predictReading(tk, withDeclaredReadings(x.ja, x.override || x.where.startsWith('vocab:')));
      const want = normKana(x.reading);
      if (pred === null) warn(x.where, `reading could not be checked automatically for "${x.ja}"`);
      else if (pred !== want) {
        if (x.override && normKana(x.override.analyser) === pred) overrides++;
        else
          err(
            x.where,
            `reading "${x.reading}" does not match "${x.ja}" (analyser predicts "${pred}"; if the analyser is wrong add readingOverride)`,
          );
      } else if (x.override) warn(x.where, 'readingOverride is not needed: the analyser agrees');
    }
    // register consistency within a turn
    for (const s of scenes)
      for (const d of s.dialogues ?? [])
        for (const t of d.turns) {
          const lines = [
            { id: t.id, ja: t.ja, reg: t.register, need: true },
            ...(t.choices ?? []).map((ch) => ({ id: `${t.id}/${ch.id}`, ja: ch.ja, reg: ch.register, need: true })),
          ].filter((l) => l.ja);
          for (const l of lines) {
            const w = `${s.id}/${d.id}/${l.id}`;
            if (!l.reg) {
              err(w, 'sentence has no register tag');
              continue;
            }
            const styles = nfc(l.ja)
              .split(/(?<=[。？！?!])/)
              .map((x) => x.trim())
              .filter(Boolean)
              .map((x) => sentenceStyle(tk, x));
            if (['polite', 'honorific', 'humble'].includes(l.reg) && styles.includes('plain'))
              err(w, `tagged ${l.reg} but contains a plain-form sentence ending`);
            if (l.reg === 'casual' && styles.includes('polite'))
              err(w, 'tagged casual but contains a polite (です/ます) ending');
            if (new Set(styles.filter((x) => x !== 'unknown')).size > 1)
              err(w, 'mixes polite and plain sentence endings inside one turn');
          }
        }
  }
  for (const x of c.sentences) if (!x.register) err(x.id, 'sentence has no register tag');

  // ---- kanji-set check: only taught kanji / taught vocabulary surfaces may appear in scene text
  const kanjiDest = new Map(c.kanji.map((k) => [k.character, destOrder(k.trace?.destination)]));
  const allowedAt = (d) => {
    const o = destOrder(d);
    const set = new Set();
    for (const [ch, ord] of kanjiDest) if (ord <= o) set.add(ch);
    for (const v of c.vocab)
      if (destOrder(v.trace?.destination) <= o) for (const ch of v.surface.match(KANJI_RE) ?? []) set.add(ch);
    return set;
  };
  for (const s of scenes) {
    const allowed = allowedAt(s.destination);
    const check = (where, text) => {
      for (const ch of new Set(text?.match(KANJI_RE) ?? []))
        if (!allowed.has(ch))
          err(
            where,
            `kanji "${ch}" is not taught by ${s.destination} (not in a kanji item or vocabulary introduced up to this destination)`,
          );
    };
    for (const d of s.dialogues ?? [])
      for (const t of d.turns) {
        check(`${s.id}/${d.id}/${t.id}`, t.ja);
        for (const ch of t.choices ?? []) check(`${s.id}/${d.id}/${t.id}/${ch.id}`, ch.ja);
      }
    for (const l of s.listen ?? []) check(`${s.id}/listen/${l.id}`, l.ja);
    for (const id of s.practise ?? []) {
      const e = byId(id);
      if (!e) continue;
      check(
        e.id,
        [e.prompt?.text, e.prompt?.tts, ...(e.options ?? []), ...e.answer.filter((a) => typeof a === 'string')]
          .filter(Boolean)
          .join(' '),
      );
    }
  }

  // ---- 7. audio: text hashes
  const clip = new Map(c.audio.clips.map((a) => [a.id, a]));
  const holders = new Map(); // audio id -> { where, text }
  for (const r of collectAudioRefs(c)) {
    if (!clip.has(r.id)) err(r.where, `audio "${r.id}" is not in audio-manifest.json`);
    else holders.set(r.id, r);
  }
  for (const a of c.audio.clips) {
    const h = holders.get(a.id);
    if (!h) {
      if (!a.slowOf) warn(a.id, 'clip is not referenced by any content');
      continue;
    }
    if (!h.text) err(h.where, `audio "${a.id}" is referenced but there is no displayed text to hash`);
    else if (a.textHash !== textHash(h.text))
      err(
        a.id,
        `textHash does not match the displayed text of ${h.where} ("${h.text}"): the clip may say something else`,
      );
  }
  for (const a of c.audio.clips) if (a.slowOf && !clip.has(a.slowOf)) err(a.id, `slowOf "${a.slowOf}" does not exist`);

  // ---- review status honesty
  for (const x of [...scenes, ...exercises, ...c.sentences])
    if (x.reviewStatus === 'reviewed' && !x.reviewedBy)
      err(x.id, 'reviewStatus "reviewed" without a recorded reviewer');

  // ---- ID registry / remap
  const current = new Set([...seen.keys()]);
  for (const id of c.registry.ids)
    if (!current.has(id) && !(id in c.remap.remap))
      err(
        id,
        'id was published before but is now missing and has no entry in remap.json (learner SRS state would be lost)',
      );
  for (const [from, to] of Object.entries(c.remap.remap))
    if (!current.has(to)) err(from, `remap target "${to}" does not exist`);

  return {
    errors,
    warnings,
    stats: {
      readingOverrides: overrides,
      vocab: c.vocab.length,
      kanji: c.kanji.length,
      grammar: c.grammar.length,
      sentences: c.sentences.length,
      scenes: scenes.length,
      exercises: exercises.length,
      clips: c.audio.clips.length,
    },
  };
}
