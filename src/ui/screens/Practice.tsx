import { useMemo, useState } from 'preact/hooks';
import { Banner, Button, Card, EmptyState, TopBar } from '../components';
import { PlainRunner, type PlainResult } from '../PlainRunner';
import { PAIRS } from '../../kana/minimalPairs';
import { shuffle, type Question } from '../../quiz/build';
import { loadedPacks, lookup } from '../../content/store';
import { exerciseQuestion, LISTENING_TYPES } from '../../quiz/exercise';
import { logActiveMinutes } from '../../state/activity';

const pairQuestions = (): Question[] =>
  shuffle(PAIRS)
    .slice(0, 10)
    .map((p, i) => {
      const heard = i % 2 === 0 ? p.a : p.b;
      return {
        kind: 'choice',
        itemId: `pair:${p.a[0]}`,
        skill: 'listen',
        prompt: { speak: heard[0], instruction: `Which word did you hear? (${p.feature})` },
        options: shuffle([p.a, p.b]).map((w) => ({ id: w[0], label: `${w[0]} (${w[1]})`, ja: true })),
        answerId: heard[0],
        explain: `You heard ${heard[0]} (${heard[1]}). The pair differs in: ${p.feature}.`,
      } satisfies Question;
    });

export function ListeningLab() {
  const [round, setRound] = useState(0);
  const qs = useMemo(pairQuestions, [round]);
  const [res, setRes] = useState<PlainResult | null>(null);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Listening lab" back="#/review" />
      <div class="stack">
        <Banner>
          Minimal pairs use your device’s voice. Some voices blur the difference between long and short sounds; if you
          cannot hear it, that may be the voice, not you. Nothing here is scored or saved.
        </Banner>
        {res ? (
          <Card>
            <h2>
              {res.answers.filter((a) => a.correct).length} of {res.answers.length} correct
            </h2>
            <Button
              onClick={() => {
                setRes(null);
                setRound(round + 1);
              }}
            >
              Another round
            </Button>
          </Card>
        ) : (
          <PlainRunner key={round} questions={qs} onDone={setRes} />
        )}
      </div>
    </main>
  );
}

const SECTIONS = [
  { name: 'Vocabulary and kanji', n: 15, pick: (t: string) => t === 'sign-reading' },
  { name: 'Grammar', n: 10, pick: (t: string) => t === 'cloze' },
  { name: 'Listening', n: 10, pick: (t: string) => LISTENING_TYPES.has(t) },
];

export function Mock() {
  void loadedPacks.value;
  const [round, setRound] = useState(0);
  const [res, setRes] = useState<PlainResult | null>(null);
  const [started] = useState(() => Date.now());
  const built = useMemo(() => {
    const ex = [...lookup().exercises.values()];
    return SECTIONS.map((s) => ({
      ...s,
      qs: shuffle(ex.filter((e) => s.pick(e.type)))
        .slice(0, s.n)
        .flatMap((e) => exerciseQuestion(e) ?? []),
    }));
  }, [round, Object.keys(loadedPacks.value).length]);
  const all = built.flatMap((s) => s.qs);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Practice mock" back="#/progress" />
      <div class="stack">
        <Banner>
          A practice mock built from this app’s own items in the chapters you have downloaded. It is not an official
          JLPT test, has no scaled score, and does not predict how you would do on the real exam. Answers are not saved
          to your review schedule.
        </Banner>
        {all.length === 0 ? (
          <EmptyState title="No items installed" action={<Button href="#/journey">Open the journey</Button>}>
            Download a chapter first.
          </EmptyState>
        ) : res ? (
          <Card>
            <h2>Results</h2>
            <ul>
              {built.map((s) => {
                const ids = new Set(s.qs);
                const mine = res.answers.filter((a) => ids.has(a.q));
                const ok = mine.filter((a) => a.correct).length;
                return (
                  <li key={s.name}>
                    {s.name}: {ok} of {mine.length}
                    {mine.length ? ` (${Math.round((ok / mine.length) * 100)}%)` : ''}
                  </li>
                );
              })}
            </ul>
            <Button
              onClick={() => {
                setRes(null);
                setRound(round + 1);
              }}
            >
              New mock
            </Button>
          </Card>
        ) : (
          <PlainRunner
            key={round}
            questions={all}
            onDone={(r) => {
              setRes(r);
              void logActiveMinutes(Math.max(1, Math.round((Date.now() - started) / 60000)));
            }}
          />
        )}
      </div>
    </main>
  );
}
