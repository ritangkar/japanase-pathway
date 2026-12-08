import { useEffect, useState } from 'preact/hooks';
import { Banner, Button, Card, EmptyState, TopBar } from '../components';
import { QuizRunner, QuizSummary, type QuizResult } from '../Quiz';
import { db } from '../../state/app';
import { dueItems } from '../../data';
import { lookup, loadedPacks } from '../../content/store';
import { allKana } from '../../kana/data';
import { kanaQuestion, kanjiQuestion, parseKanaId, shuffle, vocabQuestion, type Question } from '../../quiz/build';
import { due, refreshAll } from '../../state/progress';
import { logActiveMinutes } from '../../state/activity';

const MAX_PER_SESSION = 30;

async function buildQueue(): Promise<{ questions: Question[]; total: number; skipped: number }> {
  const items = await dueItems(db(), Date.now());
  const { vocab, kanji } = lookup();
  const knownKanji = [...kanji.values()];
  const pool = allKana().map((k) => k.hira);
  const known = [...vocab.values()];
  const qs: Question[] = [];
  let skipped = 0;
  for (const it of items) {
    const k = parseKanaId(it.itemId);
    if (k) {
      qs.push(kanaQuestion(k.hira, k.script, it.skill, pool));
      continue;
    }
    if (it.itemId.startsWith('kanji:')) {
      const k = kanji.get(it.itemId);
      const kq = k ? kanjiQuestion(k, knownKanji, it.skill) : null;
      if (kq) qs.push(kq);
      else skipped++;
      continue;
    }
    const v = vocab.get(it.itemId);
    const q = v ? vocabQuestion(v, it.skill, known) : null;
    if (q) qs.push(q);
    else skipped++; // item belongs to a chapter that is not installed on this device
  }
  return { questions: shuffle(qs).slice(0, MAX_PER_SESSION), total: items.length, skipped };
}

export function ReviewHub() {
  useEffect(() => void refreshAll(), []);
  const n = due.value;
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Review" />
      <div class="stack">
        <Card>
          <h2>{n} due now</h2>
          <p class="muted">
            Reviews are spaced by how well you remember each item. Answering a few every day beats long sessions.
          </p>
          <Button block href="#/review/session" disabled={n === 0}>
            {n === 0 ? 'Nothing due' : 'Start review'}
          </Button>
        </Card>
        <Card>
          <h2>Listening lab</h2>
          <p class="muted">Hear short and long sounds, doubled consonants and voicing in word pairs.</p>
          <Button kind="secondary" href="#/lab">
            Minimal pairs
          </Button>{' '}
          <Button kind="secondary" href="#/lab/announcements">
            Announcements
          </Button>
        </Card>
        <Card>
          <h2>Grammar</h2>
          <p class="muted">Every grammar point from the chapters you have downloaded, with examples.</p>
          <Button kind="secondary" href="#/grammar">
            Grammar library
          </Button>
        </Card>
        <Card>
          <h2>Kanji</h2>
          <p class="muted">Meanings, readings and stroke order for the kanji in your downloaded chapters.</p>
          <Button kind="secondary" href="#/kanji">
            Kanji
          </Button>
        </Card>
        <Card>
          <h2>Kana</h2>
          <p class="muted">Learn hiragana and katakana row by row, and train the beat of Japanese.</p>
          <div class="row">
            <Button kind="secondary" href="#/kana">
              Kana trainer
            </Button>
            <Button kind="secondary" href="#/kana/moras">
              Mora beat
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}

export function ReviewSession() {
  const [q, setQ] = useState<Awaited<ReturnType<typeof buildQueue>> | null>(null);
  const [res, setRes] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  const started = useState(() => Date.now())[0];
  useEffect(() => {
    setQ(null);
    setRes(null);
    void buildQueue().then(setQ);
  }, [round, Object.keys(loadedPacks.value).length]);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Review" back="#/review" />
      <div class="stack">
        {!q ? (
          <p class="muted">Loading…</p>
        ) : res ? (
          <QuizSummary r={res} back="#/" {...(q.total > MAX_PER_SESSION ? { again: () => setRound(round + 1) } : {})} />
        ) : q.questions.length === 0 ? (
          <EmptyState title="Nothing to review" action={<Button href="#/">Back to today</Button>}>
            {q.skipped > 0
              ? `${q.skipped} due item${q.skipped === 1 ? ' belongs' : 's belong'} to a chapter that is not downloaded on this device.`
              : 'You are all caught up.'}
          </EmptyState>
        ) : (
          <>
            {q.skipped > 0 && (
              <Banner>
                {q.skipped} due item{q.skipped === 1 ? ' is' : 's are'} hidden because their chapter is not downloaded.
              </Banner>
            )}
            <QuizRunner
              questions={q.questions}
              onDone={(r) => {
                setRes(r);
                void logActiveMinutes(Math.max(1, Math.round((Date.now() - started) / 60000))).then(refreshAll);
              }}
            />
          </>
        )}
      </div>
    </main>
  );
}
