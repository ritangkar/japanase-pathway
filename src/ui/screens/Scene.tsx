import { useEffect, useMemo, useState } from 'preact/hooks';
import { AudioControls, AudioNotice, Banner, Button, Card, EmptyState, Ja, Progress, TopBar } from '../components';
import { QuizRunner, QuizSummary, type QuizResult } from '../Quiz';
import { db } from '../../state/app';
import { lookup, mediaUrl, packForDestination, sceneFor } from '../../content/store';
import type { Choice, Scene as SceneT, Turn } from '../../content/types';
import { destById } from '../../journey/ref';
import { shuffle } from '../../quiz/build';
import { exerciseQuestion, LISTENING_TYPES, READING_TYPES } from '../../quiz/exercise';
import { recordSceneResult } from '../../domain/engine';
import { refreshAll } from '../../state/progress';
import { logActiveMinutes } from '../../state/activity';

type StageId = 'explore' | 'observe' | 'listen' | 'understand' | 'dialogue' | 'practise' | 'retain' | 'culture';
const SPEAKERS: Record<string, string> = { player: 'You', staff: 'Staff', officer: 'Officer' };
const TITLES: Record<StageId, string> = {
  explore: 'Explore',
  observe: 'Observe',
  listen: 'Listen',
  understand: 'Understand',
  dialogue: 'Talk',
  practise: 'Practise',
  retain: 'Retain',
  culture: 'Culture',
};

function stagesOf(s: SceneT): StageId[] {
  const out: StageId[] = [];
  if (s.explore.hotspots.length || s.explore.image) out.push('explore');
  if (s.observe.length) out.push('observe');
  if (s.listen?.length) out.push('listen');
  if (lookup().grammar.size && [...lookup().grammar.values()].some((g) => g.firstScene === s.destination))
    out.push('understand');
  if (s.dialogues.length) out.push('dialogue');
  if (s.practise.length) out.push('practise');
  if (s.retain?.length) out.push('retain');
  if (s.culture?.length) out.push('culture');
  return out;
}

function Explore({ scene, packId, next }: { scene: SceneT; packId: string; next: () => void }) {
  const [url, setUrl] = useState<string>();
  const [open, setOpen] = useState<string | null>(null);
  const { vocab } = lookup();
  useEffect(() => void mediaUrl(packId, 'img', scene.explore.image).then(setUrl), [scene, packId]);
  const alt = packForDestination(scene.destination)?.images.find((i) => i.id === scene.explore.image)?.alt ?? '';
  const shown = open ? scene.explore.hotspots.find((h) => h.id === open) : undefined;
  const v = shown ? vocab.get(shown.vocab) : undefined;
  return (
    <div class="stack">
      {scene.explore.narration && <p>{scene.explore.narration}</p>}
      {url ? (
        <img src={url} alt={alt} style={{ width: '100%', borderRadius: '12px' }} />
      ) : (
        alt && <p class="muted">{alt}</p>
      )}
      <p class="label">Tap to learn what you see</p>
      <div class="row" style={{ flexWrap: 'wrap' }}>
        {scene.explore.hotspots.map((h) => (
          <button key={h.id} class="btn secondary" onClick={() => setOpen(h.id)} aria-pressed={open === h.id}>
            {vocab.get(h.vocab)?.surface ?? h.id}
          </button>
        ))}
      </div>
      {v && (
        <Card>
          <Ja text={v.surface} reading={v.reading} />
          <p>{v.glosses[0]?.text}</p>
          <AudioControls text={v.reading} label="Hear it" />
          <AudioNotice />
        </Card>
      )}
      <Button block onClick={next}>
        Continue
      </Button>
    </div>
  );
}

function Observe({ ids, next }: { ids: string[]; next: () => void }) {
  const { vocab } = lookup();
  return (
    <div class="stack">
      <p class="muted">Read each word, listen, and notice how it looks.</p>
      {ids.map((id) => {
        const v = vocab.get(id);
        if (!v) return null;
        return (
          <Card key={id}>
            <Ja text={v.surface} reading={v.reading} />
            <p class="muted">{v.glosses[0]?.text}</p>
            <AudioControls text={v.reading} />
          </Card>
        );
      })}
      <AudioNotice />
      <Button block onClick={next}>
        Continue
      </Button>
    </div>
  );
}

function Understand({ destination, next }: { destination: string; next: () => void }) {
  const { grammar, sentences } = lookup();
  const points = [...grammar.values()].filter((g) => g.firstScene === destination);
  return (
    <div class="stack">
      {points.map((g) => (
        <Card key={g.id}>
          <h3 lang="ja">{g.pattern}</h3>
          <p>{g.summary}</p>
          {g.notes.map((n, k) => (
            <p class="muted" key={k}>
              {n.text}
            </p>
          ))}
          {g.examples.map((sid) => {
            const s = sentences.get(sid);
            return s ? (
              <div key={sid}>
                <Ja text={s.ja} reading={s.reading} />
                <p class="muted small">{s.en}</p>
                <AudioControls text={s.reading || s.ja} />
              </div>
            ) : null;
          })}
        </Card>
      ))}
      <AudioNotice />
      <Button block onClick={next}>
        Continue
      </Button>
    </div>
  );
}

function Listen({ items, next }: { items: NonNullable<SceneT['listen']>; next: () => void }) {
  const [shown, setShown] = useState<Record<string, boolean>>({});
  return (
    <div class="stack">
      <p class="muted">Listen first. Reveal the text only when you need it.</p>
      {items.map((it) => (
        <Card key={it.id}>
          <AudioControls text={it.reading ?? it.ja} />
          {it.gist && <p class="muted">Gist: {it.gist}</p>}
          {shown[it.id] ? (
            <Ja text={it.ja} reading={it.reading ?? ''} />
          ) : (
            <Button kind="ghost" onClick={() => setShown({ ...shown, [it.id]: true })}>
              Show text
            </Button>
          )}
        </Card>
      ))}
      <AudioNotice />
      <Button block onClick={next}>
        Continue
      </Button>
    </div>
  );
}

function Dialogue({ scene, onCritical, next }: { scene: SceneT; onCritical: () => void; next: () => void }) {
  const dlg = scene.dialogues[0]!;
  const byId = useMemo(() => new Map(dlg.turns.map((t) => [t.id, t])), [dlg]);
  const [cur, setCur] = useState<Turn | undefined>(byId.get(dlg.start));
  const [picked, setPicked] = useState<Choice | null>(null);
  const shuffled = useMemo(() => shuffle(cur?.choices ?? []), [cur]);
  if (!cur) return <Banner kind="warn">This dialogue is malformed.</Banner>;
  const go = (id?: string) => {
    setPicked(null);
    const n = id ? byId.get(id) : undefined;
    if (!n) return next();
    setCur(n);
  };
  const choose = (c: Choice) => {
    setPicked(c);
    if (!c.correct && c.critical) onCritical();
  };
  return (
    <div class="stack">
      {cur.ja ? (
        <Card>
          <p class="label">{SPEAKERS[cur.speaker] ?? cur.speaker}</p>
          <Ja text={cur.ja} reading={cur.reading ?? ''} />
          {cur.en && <p class="muted">{cur.en}</p>}
          <AudioControls text={cur.reading ?? cur.ja} />
        </Card>
      ) : (
        !picked && <p class="label">Your turn: choose a reply</p>
      )}
      <AudioNotice />
      {cur.choices && !picked && (
        <div class="choices" role="group" aria-label="Your reply">
          {shuffled.map((c) => (
            <button key={c.id} class="choice" lang="ja" onClick={() => choose(c)}>
              {c.ja}
            </button>
          ))}
        </div>
      )}
      {picked && (
        <div role="status" class="stack">
          <Banner kind={picked.correct ? 'ok' : 'warn'}>
            <strong>{picked.correct ? 'Good reply.' : 'That would not work well here.'}</strong> {picked.consequence}
          </Banner>
          <Button block onClick={() => go(picked.next)}>
            {picked.correct ? 'Continue' : 'Try again from here'}
          </Button>
        </div>
      )}
      {!cur.choices && (
        <Button block onClick={() => go(cur.end ? undefined : cur.next)}>
          {cur.end || !cur.next ? 'Finish conversation' : 'Continue'}
        </Button>
      )}
    </div>
  );
}

export function Scene({ id }: { id: string }) {
  const scene = sceneFor(id);
  const dest = destById(id);
  const stages = useMemo(() => (scene ? stagesOf(scene) : []), [scene]);
  const [i, setI] = useState(0);
  const [critical, setCritical] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [practiceFlags, setFlags] = useState({ listening: false, reading: false, criticals: 0 });
  const [saved, setSaved] = useState<string | null>(null);
  const started = useMemo(() => Date.now(), []);

  const pack = scene ? packForDestination(id) : undefined;
  const { exercises } = lookup();
  const practice = useMemo(
    () =>
      scene
        ? scene.practise
            .map((eid) => exercises.get(eid))
            .flatMap((e) => {
              if (!e) return [];
              const q = exerciseQuestion(e);
              return q ? [{ e, q }] : [];
            })
        : [],
    [scene],
  );

  if (!scene || !pack)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title={dest?.title ?? 'Scene'} back="#/journey" />
        <EmptyState title="Scene not available" action={<Button href="#/journey">Back to the map</Button>}>
          This scene is not installed. Download its chapter from the journey map first.
        </EmptyState>
      </main>
    );

  const stage = stages[i];
  const advance = () => setI((n) => n + 1);
  const finishPractice = async (r: QuizResult) => {
    setResult(r);
    const miss = new Set(r.missed);
    const pass = (types: Set<string>) => {
      const qs = practice.filter((p) => types.has(p.e.type));
      return qs.length > 0 && qs.filter((p) => !miss.has(p.q.itemId)).length / qs.length >= 0.7;
    };
    setFlags({
      listening: pass(LISTENING_TYPES),
      reading: pass(READING_TYPES),
      criticals: practice.filter((p) => p.e.critical && miss.has(p.q.itemId)).length,
    });
  };
  const complete = async () => {
    const evidence = {
      sceneCompleted: true,
      criticalErrors: critical + practiceFlags.criticals,
      listeningPassed: practiceFlags.listening,
      readingPassed: practiceFlags.reading,
    };
    const pct = result ? Math.round((result.correct / Math.max(1, result.asked)) * 100) : 0;
    await recordSceneResult(db(), id, evidence, pct);
    await logActiveMinutes(Math.max(1, Math.round((Date.now() - started) / 60000)));
    await refreshAll();
    setSaved(
      'Scene recorded. Mastery also needs the required items to be learned across separate days, so keep reviewing.',
    );
  };

  const done = i >= stages.length;
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title={scene.title} back="#/journey" />
      <div class="stack">
        <Progress value={(Math.min(i, stages.length) / Math.max(1, stages.length)) * 100} label="Scene progress" />
        {!done && stage && <h2>{TITLES[stage]}</h2>}
        {stage === 'explore' && <Explore scene={scene} packId={pack.packId} next={advance} />}
        {stage === 'observe' && <Observe ids={scene.observe} next={advance} />}
        {stage === 'listen' && scene.listen && <Listen items={scene.listen} next={advance} />}
        {stage === 'understand' && <Understand destination={id} next={advance} />}
        {stage === 'dialogue' && <Dialogue scene={scene} onCritical={() => setCritical((n) => n + 1)} next={advance} />}
        {stage === 'practise' &&
          (result ? (
            <>
              <QuizSummary r={result} back={`#/journey`} />
              <Button block onClick={advance}>
                Continue
              </Button>
            </>
          ) : practice.length ? (
            <QuizRunner questions={practice.map((p) => p.q)} onDone={(r) => void finishPractice(r)} />
          ) : (
            <Banner>This scene has no scored exercises.</Banner>
          ))}
        {stage === 'retain' && (
          <Card>
            <p>These items are now scheduled. Review them tomorrow and on later days.</p>
            <Button block onClick={advance}>
              Continue
            </Button>
          </Card>
        )}
        {stage === 'culture' && (
          <div class="stack">
            {scene.culture?.map((c, k) => (
              <Card key={k}>
                <p>{c.text}</p>
                <p class="muted small">Source: {c.source}</p>
              </Card>
            ))}
            <Button block onClick={advance}>
              Continue
            </Button>
          </div>
        )}
        {done && (
          <Card>
            <h2>Scene finished</h2>
            {critical + practiceFlags.criticals > 0 && (
              <p>
                Critical mistakes: {critical + practiceFlags.criticals}. Mastery allows at most{' '}
                {scene.mastery.maxCriticalErrors}.
              </p>
            )}
            {saved ? (
              <>
                <Banner kind="ok">{saved}</Banner>
                <Button block href="#/">
                  Back to today
                </Button>
              </>
            ) : (
              <Button block onClick={() => void complete()}>
                Save result
              </Button>
            )}
          </Card>
        )}
      </div>
    </main>
  );
}
