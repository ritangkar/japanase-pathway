import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AudioControls, Banner, Button, Card, EmptyState, Progress, TopBar } from '../components';
import { db } from '../../state/app';
import { getMeta, setMeta } from '../../data';
import { loadedPacks, lookup } from '../../content/store';
import { logActiveMinutes } from '../../state/activity';
import { buildExam, EXAM_LEVELS, type BuiltSection, type ExamLevel } from '../../quiz/mockExam';
import type { Exercise, Level } from '../../content/types';
import type { Question } from '../../quiz/build';

interface Best {
  pct: number;
  at: number;
}
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function ExamHub() {
  const [best, setBest] = useState<Record<string, Best | undefined>>({});
  useEffect(() => {
    void Promise.all(EXAM_LEVELS.map(async (l) => [l, await getMeta<Best>(db(), `exam:${l}`)] as const)).then((r) =>
      setBest(Object.fromEntries(r)),
    );
  }, []);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Exam-style mock" back="#/progress" />
      <div class="stack">
        <Banner>
          Three timed sections like the JLPT (vocabulary and kanji, grammar and reading, listening), with no feedback
          until the end and no going back to an earlier section. It is built only from this app’s own items for the
          chapters you have downloaded. It is not an official test, has no scaled score and does not predict a result.
          The time per question is a pace, not the official limit.
        </Banner>
        <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
          {EXAM_LEVELS.map((l) => (
            <li key={l}>
              <a
                class="card"
                style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
                href={`#/exam/${l}`}
              >
                <strong>{l} exam-style mock</strong>
                <span class="muted small"> · {best[l] ? `last result ${best[l]!.pct}%` : 'not taken yet'}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function SectionRunner({ section, onDone }: { section: BuiltSection; onDone: (picked: (string | null)[]) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<(string | null)[]>(() => section.questions.map(() => null));
  const [left, setLeft] = useState(section.seconds);
  const doneRef = useRef(false);
  const finish = (p: (string | null)[]) => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone(p);
  };
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left <= 0) finish(pickedRef.current);
  }, [left]);
  const q = section.questions[i];
  if (!q || q.kind !== 'choice') return null;
  return (
    <div class="stack">
      <div class="row" style={{ justifyContent: 'space-between' }}>
        <strong>{section.name}</strong>
        <span aria-label="Time left" role="timer">
          {fmt(Math.max(0, left))}
        </span>
      </div>
      <Progress value={((i + 1) / section.questions.length) * 100} label="Progress" />
      <p class="muted small" aria-live="polite">
        Question {i + 1} of {section.questions.length}
      </p>
      <Card>
        <div class="stack">
          <p class="label" id="ex-instruction">
            {q.prompt.instruction}
          </p>
          {q.prompt.text && (
            <p class="jp-line ja" lang={/[぀-ヿ一-鿿]/.test(q.prompt.text) ? 'ja' : 'en'}>
              {q.prompt.text}
            </p>
          )}
          {q.prompt.speak && <AudioControls text={q.prompt.speak} />}
          <div class="choices" role="group" aria-labelledby="ex-instruction">
            {q.options.map((o) => (
              <button
                key={o.id}
                class="choice center"
                aria-pressed={picked[i] === o.id}
                lang={o.ja ? 'ja' : undefined}
                onClick={() => setPicked(picked.map((p, k) => (k === i ? o.id : p)))}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <div class="row">
        <Button kind="secondary" disabled={i === 0} onClick={() => setI(i - 1)}>
          Previous
        </Button>
        {i + 1 < section.questions.length ? (
          <Button onClick={() => setI(i + 1)}>Next</Button>
        ) : (
          <Button onClick={() => finish(picked)}>Finish section</Button>
        )}
      </div>
    </div>
  );
}

export function Exam({ level }: { level: string }) {
  const lv = EXAM_LEVELS.find((l) => l === level) as ExamLevel | undefined;
  void loadedPacks.value;
  const built = useMemo(() => {
    if (!lv) return [];
    const { exercises, vocab, grammar, kanji } = lookup();
    const levelOf = (e: Exercise): Level | undefined => {
      const id = e.targets[0] ?? '';
      return (vocab.get(id) ?? grammar.get(id) ?? kanji.get(id))?.level;
    };
    return buildExam(lv, [...exercises.values()], levelOf);
  }, [lv, Object.keys(loadedPacks.value).length]);
  const [started, setStarted] = useState<number | null>(null);
  const [sec, setSec] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[][]>([]);
  const finished = started !== null && sec >= built.length;
  const usable = built.filter((s) => s.questions.length >= 5);
  const totalQ = built.reduce((n, s) => n + s.questions.length, 0);
  const score = built.map((s, k) => {
    const a = answers[k] ?? [];
    const right = s.questions.filter((q, j) => q.kind === 'choice' && a[j] === q.answerId).length;
    return { name: s.name, right, total: s.questions.length };
  });
  const right = score.reduce((n, s) => n + s.right, 0);
  const pct = totalQ ? Math.round((right / totalQ) * 100) : 0;
  useEffect(() => {
    if (!finished || !lv) return;
    void setMeta(db(), `exam:${lv}`, { pct, at: Date.now() } satisfies Best);
    void logActiveMinutes(Math.max(1, Math.round((Date.now() - (started ?? Date.now())) / 60000)));
  }, [finished]);
  if (!lv)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title="Exam-style mock" back="#/exam" />
        <EmptyState title="Unknown level" action={<Button href="#/exam">Back</Button>}>
          Choose N5, N4, N3 or N2.
        </EmptyState>
      </main>
    );
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title={`${lv} exam-style mock`} back="#/exam" />
      <div class="stack">
        {usable.length < built.length || totalQ === 0 ? (
          <EmptyState title="Not enough items yet" action={<Button href="#/journey">Open the journey</Button>}>
            This mock needs at least five {lv} questions in each section from chapters you have downloaded. Download the
            chapters that teach {lv} material first.
          </EmptyState>
        ) : started === null ? (
          <Card>
            <h2>{lv} exam-style mock</h2>
            <ul>
              {built.map((s) => (
                <li key={s.id}>
                  {s.name}: {s.questions.length} questions, {fmt(s.seconds)}
                </li>
              ))}
            </ul>
            <p class="muted small">
              Each section is timed and ends by itself when time runs out. You cannot return to an earlier section.
              Listening uses your device’s voice and may be replayed in this mock.
            </p>
            <Button onClick={() => setStarted(Date.now())}>Start</Button>
          </Card>
        ) : finished ? (
          <Card>
            <h2>Results</h2>
            <p>
              {right} of {totalQ} right ({pct}%). This is only a measure against this app’s own items.
            </p>
            <ul>
              {score.map((s) => (
                <li key={s.name}>
                  {s.name}: {s.right} of {s.total}
                </li>
              ))}
            </ul>
            <h3>Review of mistakes</h3>
            <ul class="stack">
              {built.flatMap((s, k) =>
                s.questions.flatMap((q: Question, j) =>
                  q.kind === 'choice' && (answers[k]?.[j] ?? null) !== q.answerId ? (
                    <li key={`${k}-${j}`}>
                      <span lang="ja">{q.prompt.text ?? q.prompt.speak}</span>
                      <br />
                      <span class="muted small">
                        {answers[k]?.[j] === null || answers[k]?.[j] === undefined ? 'Not answered. ' : ''}
                        Answer: <span lang="ja">{q.options.find((o) => o.id === q.answerId)?.label}</span>. {q.explain}
                      </span>
                    </li>
                  ) : (
                    []
                  ),
                ),
              )}
            </ul>
            <Button href="#/exam">Back</Button>
          </Card>
        ) : (
          <SectionRunner
            key={sec}
            section={built[sec]!}
            onDone={(p) => {
              setAnswers((a) => [...a, p]);
              setSec(sec + 1);
            }}
          />
        )}
      </div>
    </main>
  );
}
