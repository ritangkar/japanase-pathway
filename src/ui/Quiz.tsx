import { useEffect, useRef, useState } from 'preact/hooks';
import { AudioControls, AudioNotice, Banner, Button, Card, Progress } from './components';
import { db, settings } from '../state/app';
import { submitReview } from '../domain/engine';
import { romajiToHiragana, romajiToKatakana } from '../kana/romaji';
import { isTypedCorrect, type Question } from '../quiz/build';
import type { Skill } from '../data/schema';

export function QuestionCard({ q, onAnswer }: { q: Question; onAnswer: (correct: boolean, ms: number) => void }) {
  const started = useRef(Date.now());
  const [picked, setPicked] = useState<string | null>(null);
  const [raw, setRaw] = useState('');
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => {
    started.current = Date.now();
    setPicked(null);
    setRaw('');
    setDone(null);
  }, [q]);

  const finish = (ok: boolean) => {
    setDone(ok);
    onAnswer(ok, Date.now() - started.current);
  };
  const kata = q.kind === 'type' && /[ァ-ヶ]/.test(q.accepted[0] ?? '');
  const converted = kata ? romajiToKatakana(raw) : romajiToHiragana(raw);

  return (
    <Card>
      <div class="stack">
        <p class="label" id="q-instruction">
          {q.prompt.instruction}
        </p>
        {q.prompt.big && (
          <p class="jp-big ja" lang="ja" aria-label={q.prompt.big}>
            {q.prompt.big}
          </p>
        )}
        {q.prompt.text && (
          <p
            class={/[぀-ヿ一-鿿]/.test(q.prompt.text) ? 'jp-line ja' : 'jp-line'}
            lang={/[぀-ヿ一-鿿]/.test(q.prompt.text) ? 'ja' : 'en'}
          >
            {q.prompt.text}
          </p>
        )}
        {q.prompt.speak && <AudioControls text={q.prompt.speak} />}
        <AudioNotice />
        {q.kind === 'choice' ? (
          <div
            class={`choices ${q.options.every((o) => o.label.length <= 4) ? 'two' : ''}`}
            role="group"
            aria-labelledby="q-instruction"
          >
            {q.options.map((o) => {
              const state = done === null ? '' : o.id === q.answerId ? 'right' : o.id === picked ? 'wrong' : '';
              return (
                <button
                  key={o.id}
                  class={`choice center ${state}`}
                  lang={o.ja ? 'ja' : undefined}
                  disabled={done !== null}
                  onClick={() => (setPicked(o.id), finish(o.id === q.answerId))}
                >
                  {o.label}
                  {state === 'right' && <span class="sr-only"> (correct)</span>}
                  {state === 'wrong' && <span class="sr-only"> (your answer, incorrect)</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            class="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (done === null && converted.trim()) finish(isTypedCorrect(q, converted));
            }}
          >
            <div class="field">
              <label for="ans">Your answer</label>
              <input
                id="ans"
                type="text"
                value={raw}
                disabled={done !== null}
                lang="ja"
                autocomplete="off"
                autocapitalize="off"
                autocorrect="off"
                spellcheck={false}
                onInput={(e) => setRaw((e.target as HTMLInputElement).value)}
              />
              {q.hint && <span class="muted small">{q.hint}</span>}
              <span class="ja jp-line" aria-live="polite" lang="ja">
                {converted}
              </span>
            </div>
            {done === null && (
              <Button type="submit" block disabled={!converted.trim()}>
                Check
              </Button>
            )}
          </form>
        )}
        {done !== null && (
          <div role="status" class="stack">
            <Banner kind={done ? 'ok' : 'warn'}>
              <strong>{done ? 'Correct.' : 'Not quite.'}</strong> {q.explain}
            </Banner>
          </div>
        )}
      </div>
    </Card>
  );
}

export interface QuizResult {
  asked: number;
  correct: number;
  missed: string[];
}

/** Runs a queue of questions. Every answer is written as a review (items + reviews atomically). A miss is asked once more at the end. */
export function QuizRunner({
  questions,
  onDone,
  requiredSkills = () => ['recognise', 'listen', 'produce'],
}: {
  questions: Question[];
  onDone: (r: QuizResult) => void;
  requiredSkills?: (itemId: string) => Skill[];
}) {
  const [queue, setQueue] = useState(questions);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const stats = useRef({ asked: 0, correct: 0, missed: new Set<string>(), retried: new Set<string>() });
  const q = queue[i];

  if (!q) return null;
  const onAnswer = (ok: boolean, ms: number) => {
    setAnswered(true);
    stats.current.asked++;
    if (ok) stats.current.correct++;
    else {
      stats.current.missed.add(q.itemId);
      const key = `${q.itemId}|${q.skill}`;
      if (!stats.current.retried.has(key)) {
        stats.current.retried.add(key);
        setQueue((cur) => [...cur, q]);
      }
    }
    void submitReview(
      db(),
      { itemId: q.itemId, skill: q.skill, rating: ok ? 3 : 1, ms },
      Date.now(),
      { desiredRetention: settings.value.desiredRetention, maximumIntervalDays: 365 },
      undefined,
      requiredSkills(q.itemId),
    );
  };
  const next = () => {
    setAnswered(false);
    if (i + 1 >= queue.length)
      onDone({ asked: stats.current.asked, correct: stats.current.correct, missed: [...stats.current.missed] });
    else setI(i + 1);
  };
  return (
    <div class="stack">
      <Progress value={(i / queue.length) * 100} label="Quiz progress" />
      <p class="muted small" aria-live="polite">
        Question {i + 1} of {queue.length}
      </p>
      <QuestionCard q={q} onAnswer={onAnswer} />
      {answered && (
        <Button block onClick={next}>
          {i + 1 >= queue.length ? 'Finish' : 'Next'}
        </Button>
      )}
    </div>
  );
}

export function QuizSummary({ r, again, back }: { r: QuizResult; again?: () => void; back: string }) {
  return (
    <Card>
      <h2>Done</h2>
      <p>
        {r.correct} of {r.asked} answers correct on the first try of each question.
      </p>
      {r.missed.length > 0 ? (
        <p class="muted">
          Missed items come back in your reviews soon: {r.missed.map((m) => m.replace(/^kana:|^vocab:/, '')).join(', ')}
        </p>
      ) : (
        <p class="muted">No misses. Your answers are scheduled for review.</p>
      )}
      <div class="row">
        {again && (
          <Button kind="secondary" onClick={again}>
            Practise again
          </Button>
        )}
        <Button href={back}>Back</Button>
      </div>
    </Card>
  );
}
