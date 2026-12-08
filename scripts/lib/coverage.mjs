// Honest coverage: counts only what exists and passes through the schema; never estimates.
const LEVEL_OF = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'N2' };
const range = (s) => (s ?? '0-0').split('-').map((n) => parseInt(n, 10));

export function computeCoverage(c, contentVersion = '0.0.0') {
  const ref = c.reference;
  const scenes = new Map(c.packs.flatMap((p) => (p.scenes ?? []).map((s) => [s.destination, s])));
  const exercises = new Map(c.packs.flatMap((p) => (p.exercises ?? []).map((e) => [e.id, e])));
  const audioIds = new Set(c.audio.clips.map((a) => a.id));
  const sceneComplete = (s) =>
    !!s && s.dialogues?.length > 0 && s.practise?.length > 0 && s.practise.every((id) => exercises.has(id));

  const destinations = ref.destinations.map((d) => {
    const s = scenes.get(d.id);
    return {
      id: d.id,
      chapter: d.chapter,
      title: d.title,
      status: sceneComplete(s) ? 'authored' : 'missing',
      reviewStatus: s?.reviewStatus ?? null,
    };
  });
  const chapters = ref.chapters.map((ch) => {
    const ds = destinations.filter((d) => d.chapter === ch.id);
    const done = ds.filter((d) => d.status === 'authored').length;
    return { id: ch.id, title: ch.title, destinations: ds.length, authored: done, complete: done === ds.length };
  });

  const levels = ['N5', 'N4', 'N3', 'N2'].map((level) => {
    const info = ref.levels.find((l) => l.level === level);
    const gRef = ref.grammarPoints.filter((g) => g.level === level);
    const gHave = new Set(
      c.grammar
        .filter((g) => g.level === level && g.exercises?.length && g.examples?.length >= 2)
        .map((g) => g.id.replace('grammar:', '')),
    );
    const vocab = c.vocab.filter((v) => v.level === level || (level === 'N5' && v.level === 'S0'));
    const kanji = c.kanji.filter((k) => k.level === level || (level === 'N5' && k.level === 'S0'));
    const [vMin, vMax] = range(info?.vocabRange);
    const [kMin, kMax] = range(info?.kanjiRange);
    const withAudio = vocab.filter((v) => v.audio?.some((a) => audioIds.has(a))).length;
    return {
      level,
      grammar: {
        target: gRef.length,
        authored: gHave.size,
        missing: gRef.filter((g) => !gHave.has(g.id)).map((g) => g.id),
      },
      vocabulary: { targetRange: [vMin, vMax], authored: vocab.length, withBundledAudio: withAudio },
      kanji: { targetRange: [kMin, kMax], authored: kanji.length },
      complete: gRef.length > 0 && gHave.size === gRef.length && vocab.length >= vMin && kanji.length >= kMin,
    };
  });

  const all = [...c.vocab, ...c.kanji, ...c.grammar, ...c.sentences, ...[...scenes.values()], ...exercises.values()];
  const reviewed = all.filter((x) => x.reviewStatus === 'reviewed').length;
  return {
    schemaVersion: '1.0.0',
    contentVersion,
    note: 'Counts of authored, schema-valid content only. Targets are reconstructed ranges, not official lists. "complete" requires every grammar point plus the minimum of the vocabulary and kanji ranges.',
    totals: {
      vocab: c.vocab.length,
      kanji: c.kanji.length,
      grammar: c.grammar.length,
      sentences: c.sentences.length,
      scenes: scenes.size,
      exercises: exercises.size,
      audioClips: c.audio.clips.length,
    },
    review: { reviewed, unreviewed: all.length - reviewed },
    levels,
    chapters,
    destinations,
    professional: { modules: ref.professional.modules.map((m) => ({ id: m.id, module: m.module, status: 'missing' })) },
  };
}
export { LEVEL_OF };
