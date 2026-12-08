// npm run author:ch01 | author:ch02 — turns scripts/author/<ch>-data.mjs and <ch>-scenes.mjs into the committed content JSON and SVG scenes.
// The generated files under content/ are the source of truth for the app; this script is an authoring aid.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const ch = process.argv[2] ?? 'ch01';
const { VOCAB, SENT, GRAMMAR, META } = await import(`./${ch}-data.mjs`);
const { SCENES } = await import(`./${ch}-scenes.mjs`);
const { KANJI: KANJI_DATA } = await import('./kanji-data.mjs');
const readJson = (p, d) => {
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return d;
  }
};

const DESTS = Object.keys(VOCAB);
const STAGES = ['explore', 'observe', 'listen', 'understand', 'interact', 'practise', 'retain', 'progress'];
const KANJI = /[一-鿿]/;
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const trace = (dest, exercises) => ({
  stage: META.stages?.[dest] ?? META.stage,
  chapter: META.chapter,
  destination: dest,
  scenarios: [`sc:${dest}`],
  exercises,
});

// ---- vocabulary and one exercise per word
const vocab = [];
const exercises = [];
const exByDest = Object.fromEntries(DESTS.map((d) => [d, []]));
// vocab of earlier destinations and chapters, newest first
const seenBefore = readJson('content/lexicon/vocab.json', [])
  .filter((v) => v.trace.chapter < META.chapter)
  .map((v) => [v.id.slice(6), v.surface, v.reading, v.glosses[0].text, v.category, {}, v.trace.chapter])
  .reverse();
for (const dest of DESTS) {
  const here = VOCAB[dest];
  const pool = (kanjiClass, selfId) => {
    // Professional modules may only borrow distractors from chapters their gate has already covered.
    const cap = META.caps?.[dest];
    const same = [...here, ...seenBefore]
      .filter((v) => !cap || !v[6] || v[6] === META.chapter || v[6] <= cap)
      .filter((v) => v[0] !== selfId && KANJI.test(v[1]) === kanjiClass);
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
      pos: extra.pos ?? ['noun'],
      register: 'neutral',
      level: META.level,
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
for (const [gid, [pattern, summary, note, first, recycled, cloze, register = 'polite']] of Object.entries(GRAMMAR)) {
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
    level: META.level,
    register,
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
        register: st[3] ?? 'polite',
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
  // every scene needs a listening exercise for the mastery rule; add one from its own spoken lines if none exists
  const hasListening = exByDest[dest].some((id) => exercises.find((e) => e.id === id)?.type === 'audio-recognition');
  if (!hasListening) {
    const lines = [
      ...S.listen.map((l) => [l[0], l[1], l[2]]),
      ...steps.filter((x) => x[0] === 's').map((x) => [x[1], x[2], '']),
    ];
    const uniq = [...new Map(lines.map((l) => [l[0], l])).values()].slice(0, 4);
    if (uniq.length < 3) throw new Error(`${dest}: needs three distinct spoken lines for a listening exercise`);
    const exId = `ex:${dest}-lst1`;
    exercises.push({
      id: exId,
      type: 'audio-recognition',
      skill: 'listen',
      prompt: { tts: uniq[0][1], instruction: 'Listen, then choose the line you heard.' },
      options: uniq.map((l) => l[0]),
      answer: [0],
      distractorRule: 'manual',
      distractorNote: 'Other lines spoken in this same scene.',
      targets: [S.required.find((r) => r.startsWith('vocab:'))],
      feedback: { wrong: `You heard: ${uniq[0][0]}${uniq[0][2] ? ` (${uniq[0][2]})` : ''}` },
      reviewStatus: 'unreviewed',
    });
    exByDest[dest].push(exId);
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

// ---- kanji: taught at the first destination whose vocabulary uses them, unless an earlier chapter already taught them
const kanjiItems = [];
const earlierKanji = new Set(
  readJson('content/lexicon/kanji.json', [])
    .filter((k) => k.trace.chapter < META.chapter)
    .map((k) => k.character),
);
const kanjiMeaning = (c) => KANJI_DATA[c][0][0];
for (const [chr, [meanings, on, kun]] of Object.entries(KANJI_DATA)) {
  if (earlierKanji.has(chr)) continue;
  const dest = DESTS.find((d) => VOCAB[d].some((w) => w[1].includes(chr)));
  if (!dest) continue;
  const code = chr.codePointAt(0).toString(16).padStart(5, '0');
  const svg = readFileSync(`content/kanji-strokes/${code}.svg`, 'utf8');
  const strokes = (svg.match(/<path /g) ?? []).length;
  const examples = vocab
    .filter((v) => v.surface.includes(chr))
    .slice(0, 3)
    .map((v) => ({ word: v.surface, reading: v.reading, vocab: v.id }));
  const others = Object.keys(KANJI_DATA).filter((c) => c !== chr && kanjiMeaning(c) !== kanjiMeaning(chr));
  const pick = others
    .map((c, i) => [c, (c.codePointAt(0) * 31 + chr.codePointAt(0) * 17 + i) % 997])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map((x) => x[0]);
  const ansIdx = chr.codePointAt(0) % 4;
  const opts = pick.map(kanjiMeaning);
  opts.splice(ansIdx, 0, kanjiMeaning(chr));
  const exId = `ex:kanji-${code}`;
  exercises.push({
    id: exId,
    type: 'sign-reading',
    skill: 'recognise',
    prompt: { text: chr, instruction: 'What does this kanji mean?' },
    options: opts,
    answer: [ansIdx],
    distractorRule: 'manual',
    distractorNote: 'Meanings of other kanji taught so far, picked so none repeats the correct meaning.',
    targets: [`kanji:${chr}`],
    feedback: { wrong: `${chr} means "${meanings.join('; ')}". Readings: ${[...on, ...kun].join('、')}.` },
    reviewStatus: 'unreviewed',
  });
  exByDest[dest].push(exId);
  kanjiItems.push({
    id: `kanji:${chr}`,
    character: chr,
    meanings,
    readings: { on, kun },
    strokeCount: strokes,
    strokeData: `kvg:${code}`,
    level: META.level,
    examples,
    trace: trace(dest, [exId]),
    exercises: [exId],
    source: { kanjidic2: false, kanjivg: true, licence: ['LIC-KANJIVG', 'LIC-ORIGINAL'] },
    reviewStatus: 'unreviewed',
  });
  images.push({
    id: `img:kvg-${code}`,
    file: `kanji-strokes/${code}.svg`,
    alt: `Stroke order of ${chr}, ${strokes} strokes`,
    source: 'KanjiVG',
    licence: 'LIC-KANJIVG',
    attribution: 'KanjiVG, Ulrich Apel and contributors, CC BY-SA 3.0',
  });
}

// ---- write (merged with other chapters' content)
const mine = (x) => x.trace?.chapter === META.chapter;
const merge = (path, fresh, keep) => write(path, [...readJson(path, []).filter(keep), ...fresh]);
merge('content/lexicon/vocab.json', vocab, (x) => !mine(x));
merge('content/lexicon/grammar.json', grammar, (x) => !mine(x));
merge('content/lexicon/kanji.json', kanjiItems, (x) => !mine(x));
const sentIds = new Set(sentences.map((x) => x.id));
merge('content/lexicon/sentences.json', sentences, (x) => !sentIds.has(x.id));
const imgIds = new Set(images.map((x) => x.id));
const im = readJson('content/images/image-manifest.json', { schemaVersion: '1.0.0', images: [] });
write('content/images/image-manifest.json', {
  schemaVersion: '1.0.0',
  images: [...im.images.filter((x) => !imgIds.has(x.id)), ...images],
});
mkdirSync(`content/packs/${ch}`, { recursive: true });
write(`content/packs/${ch}/pack.json`, {
  packId: META.packId,
  schemaVersion: '1.0.0',
  version: META.version,
  title: META.title,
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
