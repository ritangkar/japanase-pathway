import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  AudioControls,
  AudioNotice,
  Banner,
  Button,
  Card,
  Chip,
  Progress,
  Ring,
  Segmented,
  TopBar,
} from '../components';
import { QuizRunner, QuizSummary, type QuizResult } from '../Quiz';
import { db, settings } from '../../state/app';
import { ROWS, forScript, kanaItemId, type KanaRow, type Script } from '../../kana/data';
import { moras } from '../../kana/romaji';
import { MORA_PAIRS } from '../../kana/moraWords';
import { KANA_SKILLS, rowQuiz, shuffle, type Question } from '../../quiz/build';
import { playText, stopAudio } from '../../audio/player';
import { voiceStatus } from '../../audio/tts';
import { Switch } from '../components';

type KanaState = 'new' | 'learning' | 'learned';
async function loadKanaStates(): Promise<Record<string, KanaState>> {
  const all = (await db().getAll('mastery')) as { id: string; state: string }[];
  const out: Record<string, KanaState> = {};
  for (const m of all)
    if (m.id.startsWith('item:kana:')) out[m.id.slice(5)] = m.state === 'learned' ? 'learned' : 'learning';
  return out;
}
const rowState = (row: KanaRow, script: Script, st: Record<string, KanaState>) => {
  const states = row.chars.map((c) => st[kanaItemId(c.hira, script)] ?? 'new');
  const learned = states.filter((s) => s === 'learned').length;
  const started = states.filter((s) => s !== 'new').length;
  return { learned, started, total: states.length };
};
export const romajiVisible = (mode: string, state: KanaState | undefined) =>
  mode === 'always' || (mode === 'auto' && state !== 'learned');

const SETS: [KanaRow['set'], string][] = [
  ['A', 'Set A: あ か さ た な'],
  ['B', 'Set B: は ま や ら わ'],
  ['C', 'Voiced sounds (゛ ゜)'],
  ['D', 'Combinations (ゃ ゅ ょ)'],
];

export function KanaHub({ script: initial }: { script?: Script }) {
  const [script, setScript] = useState<Script>(initial ?? 'hiragana');
  const [st, setSt] = useState<Record<string, KanaState> | null>(null);
  useEffect(() => void loadKanaStates().then(setSt), []);
  const rows = ROWS.map((r) => ({ r, ...rowState(r, script, st ?? {}) }));
  const learned = rows.reduce((n, x) => n + x.learned, 0);
  const total = rows.reduce((n, x) => n + x.total, 0);
  const next = rows.find((x) => x.learned < x.total);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Kana" back="#/review" />
      <div class="stack">
        <Segmented
          label="Script"
          value={script}
          onChange={setScript}
          options={[
            { value: 'hiragana', label: 'Hiragana ひ' },
            { value: 'katakana', label: 'Katakana カ' },
          ]}
        />
        <Card>
          <div class="row">
            <Ring value={learned / total} label={`${script} learned`} />
            <div>
              <strong>
                {learned} of {total}
              </strong>{' '}
              {script} learned
              <div class="muted small">“Learned” needs correct answers on two separate days.</div>
            </div>
          </div>
          {next && (
            <div style={{ marginTop: '0.75rem' }}>
              <Button block href={`#/kana/${script}/${next.r.id}`}>
                Next: {next.r.label}
              </Button>
            </div>
          )}
        </Card>
        {SETS.map(([set, title]) => (
          <section key={set} class="stack">
            <h2>{title}</h2>
            {rows
              .filter((x) => x.r.set === set)
              .map((x) => (
                <a
                  key={x.r.id}
                  class="card"
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: 'inherit',
                    minHeight: '56px',
                  }}
                  href={`#/kana/${script}/${x.r.id}`}
                >
                  <span class="ja" lang="ja" style={{ fontSize: '1.5rem' }}>
                    {forScript(x.r.chars.map((c) => c.hira).join(' '), script)}
                  </span>
                  <span class="grow muted small">{x.r.label}</span>
                  {x.learned === x.total ? (
                    <Chip kind="ok">learned</Chip>
                  ) : x.started > 0 ? (
                    <Chip kind="info">
                      {x.started}/{x.total} started
                    </Chip>
                  ) : (
                    <Chip>new</Chip>
                  )}
                </a>
              ))}
          </section>
        ))}
        <Card>
          <h2>Long vowels and double consonants</h2>
          <p class="muted">おばさん or おばあさん? きて or きって? Train your ear for mora length.</p>
          <Button block kind="secondary" href="#/kana/moras">
            Open the mora trainer
          </Button>
        </Card>
      </div>
    </main>
  );
}

export function KanaLearn({ script, rowId }: { script: Script; rowId: string }) {
  const row = ROWS.find((r) => r.id === rowId);
  const [st, setSt] = useState<Record<string, KanaState> | null>(null);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'done'>('intro');
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => void loadKanaStates().then(setSt), []);
  const learnedBefore = useMemo(() => {
    if (!st) return [];
    return ROWS.flatMap((r) => r.chars)
      .filter((c) => st[kanaItemId(c.hira, script)] === 'learned' && !row?.chars.some((x) => x.hira === c.hira))
      .map((c) => c.hira);
  }, [st, script, row]);
  const questions = useMemo(
    () => (row && st ? rowQuiz(row.id, script, learnedBefore) : []),
    [row, st, script, learnedBefore, round],
  );
  if (!row)
    return (
      <main class="page">
        <TopBar title="Kana" back="#/kana" />
        <Banner kind="warn">Unknown kana row.</Banner>
      </main>
    );
  if (!st)
    return (
      <main class="page" id="main">
        <p>Loading…</p>
      </main>
    );
  const c = row.chars[idx];
  return (
    <main class="page full" id="main" tabIndex={-1}>
      <TopBar title={row.label} back="#/kana" />
      {phase === 'intro' && c && (
        <div class="stack">
          <Progress value={(idx / row.chars.length) * 100} label="Introduction progress" />
          <Card>
            <div class="stack" style={{ textAlign: 'center' }}>
              <p class="jp-big ja" lang="ja">
                {forScript(c.hira, script)}
              </p>
              {romajiVisible(settings.value.romaji, st[kanaItemId(c.hira, script)]) ? (
                <p class="romaji">{c.romaji}</p>
              ) : (
                <p class="muted small">Romaji hidden (Settings → Display)</p>
              )}
              {moras(c.hira).length === 1 && c.hira.length === 2 && (
                <p class="muted small">Two letters, one beat: a single mora.</p>
              )}
              <AudioControls text={forScript(c.hira, script)} />
              <AudioNotice />
            </div>
          </Card>
          <div class="row between">
            <Button kind="ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
              ← Back
            </Button>
            {idx + 1 < row.chars.length ? (
              <Button onClick={() => setIdx(idx + 1)}>Next →</Button>
            ) : (
              <Button
                onClick={() => {
                  stopAudio();
                  setPhase('quiz');
                }}
              >
                Start the quiz
              </Button>
            )}
          </div>
          <Button kind="ghost" block onClick={() => setPhase('quiz')}>
            I know these: skip to the quiz
          </Button>
        </div>
      )}
      {phase === 'quiz' && (
        <QuizRunner
          questions={questions}
          onDone={(r) => (setResult(r), setPhase('done'))}
          requiredSkills={() => KANA_SKILLS}
        />
      )}
      {phase === 'done' && result && (
        <div class="stack">
          <QuizSummary
            r={result}
            back="#/kana"
            again={() => {
              setRound(round + 1);
              setIdx(0);
              setPhase('quiz');
            }}
          />
        </div>
      )}
    </main>
  );
}

function pairQuestions(): Question[] {
  return shuffle(
    MORA_PAIRS.flatMap((p) => {
      const mk = (which: 'short' | 'long'): Question => {
        const target = p[which];
        return {
          kind: 'choice',
          itemId: `kana:${target.kana}`,
          skill: 'listen',
          prompt: { speak: target.kana, instruction: `Listen. Which word did you hear? (${p.kind} contrast)` },
          options: shuffle([p.short, p.long]).map((w) => ({ id: w.kana, label: `${w.kana}  (${w.gloss})`, ja: true })),
          answerId: target.kana,
          explain: `${target.kana} has ${moras(target.kana).length} beats: ${moras(target.kana).join(' · ')} (${target.gloss}).`,
        };
      };
      return [mk('short'), mk('long')];
    }),
  );
}

export function MoraTrainer() {
  const [word, setWord] = useState(MORA_PAIRS[0]!.short);
  const [lit, setLit] = useState(-1);
  const [mode, setMode] = useState<'beat' | 'quiz'>('beat');
  const [result, setResult] = useState<QuizResult | null>(null);
  const [qs, setQs] = useState<Question[]>([]);
  const [quiet, setQuiet] = useState(false);
  const all = MORA_PAIRS.flatMap((p) => [p.short, p.long]);
  const ms = moras(word.kana);

  const beat = async () => {
    const speed = settings.value.audioSpeed;
    const step = speed === 1 ? 380 : 540;
    if (!quiet) void playText(word.kana, { speed });
    for (let i = 0; i < ms.length; i++) {
      setLit(i);
      await new Promise((r) => setTimeout(r, step));
    }
    setLit(-1);
  };
  return (
    <main class="page full" id="main" tabIndex={-1}>
      <TopBar title="Mora trainer" back="#/kana" />
      <div class="stack">
        <Segmented
          label="Mode"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setResult(null);
            if (m === 'quiz') setQs(pairQuestions());
          }}
          options={[
            { value: 'beat', label: 'Feel the beat' },
            { value: 'quiz', label: 'Short or long?' },
          ]}
        />
        {voiceStatus.value !== 'ok' && (
          <Banner kind="warn">
            Needs a Japanese voice on your device (Settings → Audio). Without one you can still read the beats.
          </Banner>
        )}
        {mode === 'beat' && (
          <>
            <Card>
              <p>
                Japanese counts beats (morae), not syllables. Small っ, ん and the second half of a long vowel each take
                a full beat.
              </p>
              <div class="field">
                <label for="mw">Word</label>
                <select
                  id="mw"
                  value={word.kana}
                  onChange={(e) => setWord(all.find((w) => w.kana === (e.target as HTMLSelectElement).value)!)}
                >
                  {all.map((w) => (
                    <option key={w.kana} value={w.kana}>
                      {w.kana} ({w.gloss})
                    </option>
                  ))}
                </select>
              </div>
              <p class="ja" lang="ja" style={{ fontSize: '1.5rem' }} aria-label={`${ms.length} beats: ${ms.join(' ')}`}>
                {ms.map((m, i) => (
                  <span key={i} class={`mora-box ${lit === i ? 'on' : ''}`}>
                    {m}
                  </span>
                ))}
              </p>
              <p>{ms.length} beats.</p>
              <Switch label="Beats only (no voice)" checked={quiet} onChange={setQuiet} />
              <Button block onClick={() => void beat()}>
                ▶ Play with beat
              </Button>
              <AudioNotice />
              <p class="muted small">The boxes light at an even pace; they are not synchronised to the voice.</p>
            </Card>
          </>
        )}
        {mode === 'quiz' &&
          (result ? (
            <QuizSummary
              r={result}
              back="#/kana"
              again={() => {
                setQs(pairQuestions());
                setResult(null);
              }}
            />
          ) : (
            qs.length > 0 && <QuizRunner questions={qs} onDone={setResult} requiredSkills={() => ['listen']} />
          ))}
        {mode === 'quiz' && qs.length === 0 && (
          <Button block onClick={() => setQs(pairQuestions())}>
            Start
          </Button>
        )}
      </div>
    </main>
  );
}
