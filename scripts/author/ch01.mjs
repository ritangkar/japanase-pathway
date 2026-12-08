// npm run author:ch01 — turns scripts/author/ch01-*.mjs into the committed content JSON and SVG scenes.
// The generated files under content/ are the source of truth for the app; this script is an authoring aid.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { VOCAB, SENT, GRAMMAR } from './ch01-data.mjs';
import { SCENES } from './ch01-scenes.mjs';

const DESTS = Object.keys(VOCAB);
const STAGES = ['explore', 'observe', 'listen', 'understand', 'interact', 'practise', 'retain', 'progress'];
const KANJI = /[一-鿿]/;
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const trace = (dest, exercises) => ({
  stage: 'S0',
  chapter: 'CH01',
  destination: dest,
  scenarios: [`sc:${dest}`],
  exercises,
});

// ---- vocabulary and one exercise per word
const vocab = [];
const exercises = [];
const exByDest = Object.fromEntries(DESTS.map((d) => [d, []]));
const seenBefore = []; // vocab of earlier destinations, newest first
for (const dest of DESTS) {
  const here = VOCAB[dest];
  const pool = (kanjiClass, selfId) => {
    const same = [...here, ...seenBefore].filter((v) => v[0] !== selfId && KANJI.test(v[1]) === kanjiClass);
    return same;
  };
  here.forEach((w, i) => {
    const [id, surface, reading, gloss, category, extra = {}] = w;
    const exId = `ex:${dest}-${id}`;
    const kanji = KANJI.test(surface);
    // distractors: same script class, preferring the same category and then this destination
    const cands = pool(kanji, id)
      .map((x, k) => ({ x, k, score: (x[4] === category ? 0 : 10) + (here.includes(x) ? 0 : 5) + k * 0.01 }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map((c) => c.x);
    if (cands.length < 3) throw new Error(`${id}: fewer than three distractors`);
    const opts = [...cands.map((c) => c[1])];
    const answerIdx = i % 4;
    opts.splice(answerIdx, 0, surface);
    exercises.push(
      kanji
        ? {
            id: exId,
            type: 'sign-reading',
            skill: 'recognise',
            prompt: { text: `Which one means "${gloss}"?`, instruction: 'Choose the written word.' },
            options: opts,
            answer: [answerIdx],
            distractorRule: 'manual',
            distractorNote:
              'Other written words from the same stretch of the journey, chosen from the same category where possible.',
            targets: [`vocab:${id}`],
            feedback: { wrong: `${surface} (${reading}) means "${gloss}".` },
            reviewStatus: 'unreviewed',
          }
        : {
            id: exId,
            type: 'audio-recognition',
            skill: 'listen',
            prompt: { tts: reading, instruction: 'Listen, then choose the word you heard.' },
            options: opts,
            answer: [answerIdx],
            distractorRule: 'manual',
            distractorNote:
              'Other kana words from the same stretch of the journey, chosen from the same category where possible.',
            targets: [`vocab:${id}`],
            feedback: { wrong: `You heard ${reading}: "${gloss}".` },
            reviewStatus: 'unreviewed',
          },
    );
    exByDest[dest].push(exId);
    vocab.push({
      id: `vocab:${id}`,
      schemaVersion: '1.0.0',
      surface,
      reading,
      ...(extra.override ? { readingOverride: { analyser: extra.override[0], reason: extra.override[1] } } : {}),
      pos: ['noun'],
      register: 'neutral',
      level: 'S0',
      category,
      glosses: [{ lang: 'en', text: gloss }],
      trace: trace(dest, [exId]),
      review: { skills: ['recognise', 'recall'] },
      reviewStatus: 'unreviewed',
    });
  });
  seenBefore.unshift(...here);
}

// ---- grammar, sentences, cloze exercises
const sentences = Object.entries(SENT).map(([k, [ja, reading, register, en]]) => ({
  id: `sent:${k}`,
  ja,
  reading,
  register,
  en,
  source: { licence: 'LIC-ORIGINAL' },
  reviewStatus: 'unreviewed',
}));
const grammar = [];
for (const [gid, [pattern, summary, note, first, recycled, cloze]] of Object.entries(GRAMMAR)) {
  const exId = `ex:${gid}-1`;
  const [text, options, answerIdx, distractorNote, wrong] = cloze;
  exercises.push({
    id: exId,
    type: 'cloze',
    skill: 'recall',
    prompt: { text, instruction: 'Choose the word that fits the gap.' },
    options,
    answer: [answerIdx],
    distractorRule: 'manual',
    distractorNote,
    targets: [`grammar:${gid}`],
    feedback: { wrong },
    reviewStatus: 'unreviewed',
  });
  exByDest[first].push(exId);
  const examples = sentences.filter((s) => s.id.startsWith(`sent:${gid}-`)).map((s) => s.id);
  if (examples.length < 2) throw new Error(`${gid}: needs two example sentences`);
  grammar.push({
    id: `grammar:${gid}`,
    pattern,
    level: 'N5',
    register: 'polite',
    summary,
    notes: [{ lang: 'en', text: note }],
    examples,
    firstScene: first,
    recycledIn: recycled,
    exercises: [exId],
    trace: trace(first, [exId]),
    reviewStatus: 'unreviewed',
  });
}

// ---- scenes
const scenes = [];
const images = [];
mkdirSync('content/images', { recursive: true });
for (const dest of DESTS) {
  const S = SCENES[dest];
  const turns = [];
  const steps = S.dlg;
  const idOf = (i) => `t${i + 1}`;
  steps.forEach((st, i) => {
    const id = idOf(i);
    const last = i === steps.length - 1;
    const next = last ? undefined : idOf(i + 1);
    if (st[0] === 's') {
      turns.push({
        id,
        speaker: 'staff',
        ja: st[1],
        reading: st[2],
        register: 'polite',
        ...(last ? { end: true } : { next }),
      });
    } else {
      const [, right, wrong, okTxt, badTxt, critical] = st;
      if (last) throw new Error(`${dest}: a dialogue must end with a staff line`);
      turns.push({
        id,
        speaker: 'player',
        choices: [
          { id: 'c1', ja: right[0], reading: right[1], register: 'polite', correct: true, next, consequence: okTxt },
          {
            id: 'c2',
            ja: wrong[0],
            reading: wrong[1],
            register: wrong[2],
            correct: false,
            next: `${id}-retry`,
            consequence: badTxt,
            ...(critical ? { critical: true } : {}),
          },
        ],
      });
      turns.push({
        id: `${id}-retry`,
        speaker: 'staff',
        ja: 'すみません、もういちどおねがいします。',
        reading: 'すみません、もういちどおねがいします。',
        register: 'polite',
        next: id,
      });
    }
  });
  // situation exercises mirror the dialogue's choices
  const situationIds = [];
  S.situations.forEach(([text, stepIdx, target], n) => {
    const st = steps[stepIdx];
    if (st[0] !== 'p') throw new Error(`${dest}: situation ${n} points at a staff line`);
    const [, right, wrong, , badTxt, critical] = st;
    const correctFirst = (stepIdx + n) % 2 === 0;
    const exId = `ex:${dest}-sit${n + 1}`;
    exercises.push({
      id: exId,
      type: 'response-selection',
      skill: 'recall',
      prompt: { text, instruction: 'Choose the better reply.' },
      options: correctFirst ? [right[0], wrong[0]] : [wrong[0], right[0]],
      answer: [correctFirst ? 0 : 1],
      distractorRule: 'manual',
      distractorNote: 'The wrong option is the mistake the dialogue lets you make in this situation.',
      targets: [target],
      feedback: { wrong: badTxt },
      ...(critical ? { critical: true } : {}),
      reviewStatus: 'unreviewed',
    });
    exByDest[dest].push(exId);
    situationIds.push(exId);
  });
  // the situation exercise must be reachable from the item it targets
  for (const sit of S.situations) {
    const v = vocab.find((x) => x.id === sit[2]);
    if (!v) throw new Error(`${dest}: unknown target ${sit[2]}`);
  }
  const g = grammar.filter((x) => x.firstScene === dest);
  const vocabIds = VOCAB[dest].map((w) => `vocab:${w[0]}`);
  scenes.push({
    id: `sc:${dest}`,
    destination: dest,
    title: S.title,
    objectives: S.objectives.map((text, i) => ({ id: `obj:${dest}-${i + 1}`, text })),
    stages: STAGES,
    explore: {
      image: S.image[0],
      narration: S.narration,
      hotspots: S.hotspots.map(([v, x, y], i) => ({ id: `h${i + 1}`, vocab: `vocab:${v}`, x, y })),
    },
    observe: vocabIds,
    listen: S.listen.map(([ja, reading, gist], i) => ({ id: `lst:${dest}-${i + 1}`, ja, reading, gist })),
    dialogues: [{ id: `dlg:${dest}-1`, start: 't1', turns }],
    practise: exByDest[dest],
    retain: [...vocabIds.slice(0, 5), ...g.map((x) => x.id)],
    mastery: { requiredItems: S.required, minLearnedPct: 80, minSuccessfulReviews: 2, maxCriticalErrors: 2 },
    reviewStatus: 'unreviewed',
  });
  // original SVG scene: plain shapes and the real signs as labels
  const [imgId, alt] = S.image;
  const file = `images/${imgId.slice(4)}.svg`;
  const boxes = S.scene
    .map(
      ([label, colour], i) =>
        `<g><rect x="${40 + i * 200}" y="${60 + (i % 2) * 90}" width="170" height="90" rx="10" fill="${colour}"/><text x="${125 + i * 200}" y="${115 + (i % 2) * 90}" text-anchor="middle" font-size="30" fill="#fff" font-family="'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif">${label}</text></g>`,
    )
    .join('');
  writeFileSync(
    `content/${file}`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="${alt.replace(/"/g, '')}"><rect width="640" height="360" fill="#f1f3f5"/><rect y="270" width="640" height="90" fill="#ced4da"/>${boxes}</svg>\n`,
  );
  images.push({ id: imgId, file, alt, source: 'original', licence: 'LIC-ORIGINAL' });
}

// ---- write
write('content/lexicon/vocab.json', vocab);
write('content/lexicon/grammar.json', grammar);
write('content/lexicon/sentences.json', sentences);
write('content/images/image-manifest.json', { schemaVersion: '1.0.0', images });
mkdirSync('content/packs/ch01', { recursive: true });
write('content/packs/ch01/pack.json', {
  packId: 'ch01-narita',
  schemaVersion: '1.0.0',
  version: '0.1.0',
  title: 'Chapter 1: Landing in Japan',
  destinations: DESTS,
  scenes,
  exercises,
});
// licence manifest: packs and image files are original work
const mp = 'content/licences/manifest.json';
const m = JSON.parse(readFileSync(mp, 'utf8'));
for (const path of ['content/packs/**', 'content/images/**'])
  if (!m.entries.some((e) => e.path === path)) m.entries.push({ path, licence: 'LIC-ORIGINAL', author: 'project' });
write(mp, m);
console.log(
  `ch01: ${vocab.length} vocab, ${grammar.length} grammar, ${sentences.length} sentences, ${exercises.length} exercises, ${scenes.length} scenes`,
);
