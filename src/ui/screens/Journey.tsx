import { useState } from 'preact/hooks';
import { Banner, Button, Chip, Progress, Sheet, TopBar } from '../components';
import { chapters, destById, destinations, modules, type JourneyDestination } from '../../journey/ref';
import { states } from '../../state/progress';
import {
  downloadChapter,
  downloadError,
  entryForDestination,
  indexError,
  installed,
  packIndex,
  progress,
  sceneFor,
} from '../../content/store';

const STATE_LABEL = { locked: 'Locked', unlocked: 'Open', mastered: 'Mastered' } as const;

function lockReason(d: JourneyDestination): string {
  const u = d.unlock;
  if (u.requires === null) return '';
  if (u.type === 'mastery') return `Master “${destById(u.requires)?.title ?? u.requires}” first.`;
  const ch = chapters.find((c) => c.gate === u.requires);
  return `Pass the ${ch?.title ?? 'previous chapter'} gate first.`;
}

function DestinationCard({ d, onClose }: { d: JourneyDestination; onClose: () => void }) {
  const state = states.value[d.id] ?? 'locked';
  const entry = entryForDestination(d.id);
  const have = entry ? installed.value[entry.packId] : false;
  const pg = entry ? progress.value[entry.packId] : undefined;
  const err = entry ? downloadError.value[entry.packId] : undefined;
  const authored = Boolean(sceneFor(d.id));
  return (
    <div class="stack">
      <p class="muted">
        {d.city} · {d.stage}
      </p>
      <Chip kind={state === 'mastered' ? 'ok' : 'info'}>{STATE_LABEL[state]}</Chip>
      <p>
        To master this destination: learn at least {d.mastery.minLearnedPct}% of its required items (stable memory on
        separate days), complete the scene, make at most {d.mastery.maxCriticalErrors} critical errors, and pass the
        listening and reading tasks.
      </p>
      {state === 'locked' && <Banner>{lockReason(d)}</Banner>}
      {state !== 'locked' && !entry && (
        <Banner>This destination has no lesson content yet. It is listed in the plan but not yet authored.</Banner>
      )}
      {state !== 'locked' && entry && !have && (
        <>
          <p class="muted small">
            Download “{entry.title}” (about {Math.ceil(entry.files.reduce((n, f) => n + f.bytes, 0) / 1024)} KB) to use
            it offline.
          </p>
          {pg && <Progress value={(pg.doneBytes / Math.max(1, pg.totalBytes)) * 100} label="Download progress" />}
          {err && <Banner kind="warn">Download failed: {err}</Banner>}
          <Button block onClick={() => void downloadChapter(entry)} disabled={Boolean(pg)}>
            {pg ? 'Downloading…' : err ? 'Retry download' : 'Download chapter'}
          </Button>
        </>
      )}
      {state !== 'locked' && have && authored && (
        <Button block href={`#/scene/${d.id}`}>
          {state === 'mastered' ? 'Replay scene' : 'Start scene'}
        </Button>
      )}
      {state !== 'locked' && have && !authored && (
        <Banner>This chapter is installed but has no scene for this destination.</Banner>
      )}
      <Button kind="ghost" block onClick={onClose}>
        Close
      </Button>
    </div>
  );
}

export function Journey() {
  const [sel, setSel] = useState<JourneyDestination | null>(null);
  const total = destinations.length;
  const mastered = destinations.filter((d) => states.value[d.id] === 'mastered').length;
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Journey" />
      <div class="stack">
        <p class="muted">
          {mastered} of {total} destinations mastered. Each opens only when the one before it is truly learned.
        </p>
        {indexError.value && <Banner kind="warn">Could not read the chapter list: {indexError.value}</Banner>}
        {!packIndex.value?.packs.length && !indexError.value && (
          <Banner>
            Lesson content is not published yet, so no destination can be started. The map below shows the full planned
            journey; <a href="#/progress">Progress</a> lists exactly what exists.
          </Banner>
        )}
        {chapters.map((ch) => (
          <section key={ch.id} aria-labelledby={`h-${ch.id}`}>
            <h2 id={`h-${ch.id}`}>
              {ch.title} <span class="muted small">({ch.stage})</span>
            </h2>
            <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
              {ch.destinations.map((id) => {
                const d = destById(id);
                if (!d) return null;
                const st = states.value[id] ?? 'locked';
                return (
                  <li key={id}>
                    <button
                      class="choice"
                      onClick={() => setSel(d)}
                      aria-label={`${d.title}, ${d.city}, ${STATE_LABEL[st]}`}
                    >
                      <span>
                        <strong>{d.title}</strong>
                        <span class="muted small"> · {d.city}</span>
                      </span>
                      <Chip kind={st === 'mastered' ? 'ok' : 'info'}>{STATE_LABEL[st]}</Chip>
                    </button>
                  </li>
                );
              })}
            </ul>
            <a
              class="card"
              style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
              href={`#/gate/${ch.gate}`}
            >
              <strong>Chapter gate</strong>
              <span class="muted small">
                {' '}
                ·{' '}
                {ch.destinations.every((d) => states.value[d] === 'mastered')
                  ? 'open: a mixed review of the whole chapter'
                  : 'opens when every destination above is mastered'}
              </span>
            </a>
          </section>
        ))}
        <a class="card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} href="#/capstone">
          <strong>Capstone: a week in Japan</strong>
          <span class="muted small">
            {' '}
            ·{' '}
            {states.value['D612'] && states.value['D612'] !== 'locked'
              ? 'twelve unaided conversations'
              : 'opens with destination D612'}
          </span>
        </a>
        <section aria-labelledby="h-prof">
          <h2 id="h-prof">Professional Japanese</h2>
          <p class="muted small">
            A separate lane of 14 workplace modules. Each opens when the chapter gate named in its lock message is
            passed, and it counts for its own mastery, not for the 66 journey destinations.
          </p>
          <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
            {modules.map((d) => {
              const st = states.value[d.id] ?? 'locked';
              return (
                <li key={d.id}>
                  <button
                    class="choice"
                    onClick={() => setSel(d)}
                    aria-label={`${d.id} ${d.title}, ${STATE_LABEL[st]}`}
                  >
                    <span>
                      <strong>
                        {d.id} · {d.title}
                      </strong>
                    </span>
                    <Chip kind={st === 'mastered' ? 'ok' : 'info'}>{STATE_LABEL[st]}</Chip>
                  </button>
                </li>
              );
            })}
          </ul>
          <a class="card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} href="#/work/email">
            <strong>Email composer</strong>
            <span class="muted small">
              {' '}
              ·{' '}
              {states.value['P09'] && states.value['P09'] !== 'locked'
                ? 'build or check a business email'
                : 'opens with module P09'}
            </span>
          </a>
        </section>
      </div>
      <Sheet open={sel !== null} onClose={() => setSel(null)} title={sel?.title ?? ''}>
        {sel && <DestinationCard d={sel} onClose={() => setSel(null)} />}
      </Sheet>
    </main>
  );
}
