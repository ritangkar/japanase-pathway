import { useMemo, useState } from 'preact/hooks';
import { Banner, Button, Card, EmptyState, TopBar } from '../components';
import { QuizRunner, type QuizResult } from '../Quiz';
import { db } from '../../state/app';
import { packForDestination } from '../../content/store';
import { chapters } from '../../journey/ref';
import { exerciseQuestion } from '../../quiz/exercise';
import { shuffle } from '../../quiz/build';
import { recordGateResult } from '../../domain/engine';
import { GATES, gatePassed } from '../../domain/unlock';
import { refreshAll, states } from '../../state/progress';
import { setMeta } from '../../data';
import type { Exercise } from '../../content/types';

const SAMPLE = 25; // blueprint: a gate mixes 20 to 30 earlier items

/** Chapter gate: a mixed scene drawn from every destination of the chapter, passed only with thresholds met. */
export function Gate({ gateId }: { gateId: string }) {
  const ch = chapters.find((c) => c.gate === gateId);
  const cfg = GATES[gateId];
  const allMastered = ch ? ch.destinations.every((d) => states.value[d] === 'mastered') : false;
  const pool = useMemo(() => {
    if (!ch) return [];
    const seen = new Set<string>();
    const out: Exercise[] = [];
    for (const d of ch.destinations) {
      const pack = packForDestination(d);
      for (const e of pack?.exercises ?? [])
        if (!seen.has(e.id) && exerciseQuestion(e)) {
          seen.add(e.id);
          out.push(e);
        }
    }
    return out;
  }, [ch?.id, Object.keys(states.value).length]);
  const [round, setRound] = useState(0);
  const picked = useMemo(() => shuffle(pool).slice(0, SAMPLE), [pool, round]);
  const [result, setResult] = useState<{ pct: number; criticals: number; pass: boolean } | null>(null);

  if (!ch || !cfg)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title="Gate" back="#/journey" />
        <EmptyState title="Unknown gate" />
      </main>
    );
  if (!allMastered)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title={`${ch.title}: gate`} back="#/journey" />
        <EmptyState title="Not open yet" action={<Button href="#/journey">Back to the map</Button>}>
          Master every destination of this chapter first. The gate then mixes {SAMPLE} items from across it.
        </EmptyState>
      </main>
    );

  const finish = async (r: QuizResult) => {
    const miss = new Set(r.missed);
    const criticals = picked.filter((e) => e.critical && miss.has(e.targets[0] ?? '')).length;
    const pct = Math.round((r.correct / Math.max(1, r.asked)) * 100);
    const gr = { mixedPct: pct, mockPct: null, criticalErrors: criticals };
    await recordGateResult(db(), gateId, gr);
    const pass = gatePassed(gateId, ch.destinations, new Set(ch.destinations), gr);
    if (pass) await setMeta(db(), 'lastGateAt', Date.now());
    await refreshAll();
    setResult({ pct, criticals, pass });
  };

  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title={`${ch.title}: gate`} back="#/journey" />
      <div class="stack">
        {result ? (
          <Card>
            <h2>{result.pass ? 'Gate passed' : 'Not this time'}</h2>
            <p>
              {result.pct}% correct (needed {cfg.mixedPct}%). Critical mistakes: {result.criticals} (at most{' '}
              {cfg.maxCriticalErrors} allowed).
            </p>
            {!result.pass && <p class="muted">Review, then try again. Every attempt uses a fresh mix of items.</p>}
            <div class="row">
              {!result.pass && (
                <Button
                  onClick={() => {
                    setResult(null);
                    setRound(round + 1);
                  }}
                >
                  Try again
                </Button>
              )}
              <Button kind="secondary" href="#/journey">
                Back to the map
              </Button>
            </div>
          </Card>
        ) : picked.length === 0 ? (
          <Banner>This chapter is not downloaded.</Banner>
        ) : (
          <QuizRunner
            key={round}
            questions={picked.flatMap((e) => exerciseQuestion(e) ?? [])}
            onDone={(r) => void finish(r)}
          />
        )}
      </div>
    </main>
  );
}
