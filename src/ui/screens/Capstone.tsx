import { useEffect, useMemo, useState } from 'preact/hooks';
import { AudioControls, AudioNotice, Banner, Button, Card, TopBar } from '../components';
import { db } from '../../state/app';
import { getMeta, setMeta } from '../../data';
import { refreshAll, states } from '../../state/progress';
import { sceneFor } from '../../content/store';
import { destById } from '../../journey/ref';
import { CAPSTONE_IDS, CAPSTONE_MAX_CRITICAL, CAPSTONE_PASS_PCT } from '../../work/capstone';
import { shuffle } from '../../quiz/build';
import type { Choice, Scene, Turn } from '../../content/types';

const SPEAKERS: Record<string, string> = { player: 'You', staff: 'Staff', officer: 'Officer' };

export interface CapstoneBest {
  pct: number;
  critical: number;
  passed: boolean;
  at: number;
}
interface Tally {
  right: number;
  total: number;
  critical: number;
}

/** One conversation with no hints: no English, no reading, no feedback until the end, one try per reply. */
function Conversation({ scene, onDone }: { scene: Scene; onDone: (t: Tally) => void }) {
  const dlg = scene.dialogues[0]!;
  const byId = useMemo(() => new Map(dlg.turns.map((t) => [t.id, t])), [dlg]);
  const [cur, setCur] = useState<Turn | undefined>(byId.get(dlg.start));
  const [tally, setTally] = useState<Tally>({ right: 0, total: 0, critical: 0 });
  const order = useMemo(() => shuffle(cur?.choices ?? []), [cur]);
  if (!cur) return <Banner kind="warn">This conversation is malformed.</Banner>;
  const goTo = (id: string | undefined, t: Tally) => {
    const n = id ? byId.get(id) : undefined;
    if (!n) return onDone(t);
    setCur(n);
  };
  const pick = (c: Choice) => {
    const t = {
      right: tally.right + (c.correct ? 1 : 0),
      total: tally.total + 1,
      critical: tally.critical + (!c.correct && c.critical ? 1 : 0),
    };
    setTally(t);
    // A wrong reply is not retried: the conversation carries on along the right path, so every turn is judged once.
    const good = cur.choices?.find((x) => x.correct);
    goTo(c.correct ? c.next : (good?.next ?? c.next), t);
  };
  return (
    <div class="stack">
      {cur.ja && (
        <Card>
          <p class="label">{SPEAKERS[cur.speaker] ?? cur.speaker}</p>
          <p lang="ja" class="ja">
            {cur.ja}
          </p>
          <AudioControls text={cur.reading ?? cur.ja} />
        </Card>
      )}
      <AudioNotice />
      {cur.choices ? (
        <div class="choices" role="group" aria-label="Your reply">
          {order.map((c) => (
            <button key={c.id} class="choice" lang="ja" onClick={() => pick(c)}>
              {c.ja}
            </button>
          ))}
        </div>
      ) : (
        <Button block onClick={() => goTo(cur.end ? undefined : cur.next, tally)}>
          Continue
        </Button>
      )}
    </div>
  );
}

/** Capstone: twelve unaided conversations across the journey. Opens with destination D612. */
export function Capstone() {
  useEffect(() => void refreshAll(), []);
  const open = states.value['D612'] !== undefined && states.value['D612'] !== 'locked';
  const scenes = CAPSTONE_IDS.map((id) => sceneFor(id));
  const missing = CAPSTONE_IDS.filter((_id, i) => !scenes[i]);
  const [i, setI] = useState(-1);
  const [tallies, setTallies] = useState<Tally[]>([]);
  const [best, setBest] = useState<CapstoneBest | null>(null);
  useEffect(() => void getMeta<CapstoneBest>(db(), 'capstone').then((b) => setBest(b ?? null)), []);
  const total = tallies.reduce((n, t) => n + t.total, 0);
  const right = tallies.reduce((n, t) => n + t.right, 0);
  const critical = tallies.reduce((n, t) => n + t.critical, 0);
  const pct = total ? Math.round((right / total) * 100) : 0;
  const passed = pct >= CAPSTONE_PASS_PCT && critical <= CAPSTONE_MAX_CRITICAL;
  const finished = i >= CAPSTONE_IDS.length;
  useEffect(() => {
    if (!finished) return;
    const rec: CapstoneBest = { pct, critical, passed, at: Date.now() };
    const better = !best || (rec.passed && !best.passed) || (rec.passed === best.passed && rec.pct > best.pct);
    if (better) {
      setBest(rec);
      void setMeta(db(), 'capstone', rec);
    }
  }, [finished]);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Capstone" back="#/journey" />
      {!open ? (
        <Banner>The capstone opens with destination D612, once D611 is mastered.</Banner>
      ) : missing.length ? (
        <Banner>
          The capstone draws on all six chapters. Download the chapters for {missing.join(', ')} from the Journey screen
          first.
        </Banner>
      ) : i < 0 ? (
        <div class="stack">
          <Card>
            <h2>A week in Japan</h2>
            <p>
              Twelve conversations from the whole journey: transport, food, shopping, health, phone calls, an emergency,
              work and social situations. There are no English lines, readings or hints, and you get one try per reply.
              Feedback comes at the end.
            </p>
            <p class="muted small">
              To pass: at least {CAPSTONE_PASS_PCT}% of replies right and at most {CAPSTONE_MAX_CRITICAL} serious
              mistakes. It is not an official test and does not unlock anything yet.
            </p>
            {best && (
              <p>
                Best so far: {best.pct}% ({best.passed ? 'passed' : 'not passed'}).
              </p>
            )}
            <Button onClick={() => setI(0)}>Begin</Button>
          </Card>
        </div>
      ) : finished ? (
        <Card>
          <h2>{passed ? 'Capstone passed' : 'Not passed yet'}</h2>
          <p>
            {right} of {total} replies right ({pct}%), {critical} serious mistake{critical === 1 ? '' : 's'}.
          </p>
          <ul>
            {CAPSTONE_IDS.map((id, k) => {
              const t = tallies[k];
              return (
                <li key={id}>
                  {destById(id)?.title}: {t?.right ?? 0} of {t?.total ?? 0}
                </li>
              );
            })}
          </ul>
          <p class="muted small">
            Which conversations went worst is a good guide to what to review. The Japanese is not yet reviewed by a
            native speaker.
          </p>
          <div class="row">
            <Button
              onClick={() => {
                setTallies([]);
                setI(0);
              }}
            >
              Try again
            </Button>
            <Button kind="secondary" href="#/journey">
              Back to the journey
            </Button>
          </div>
        </Card>
      ) : (
        <div class="stack">
          <Card flat>
            <p class="label">
              Conversation {i + 1} of {CAPSTONE_IDS.length}
            </p>
            <strong>{destById(CAPSTONE_IDS[i]!)?.title}</strong>
          </Card>
          <Conversation
            key={i}
            scene={scenes[i]!}
            onDone={(t) => {
              setTallies([...tallies, t]);
              setI(i + 1);
            }}
          />
        </div>
      )}
    </main>
  );
}
