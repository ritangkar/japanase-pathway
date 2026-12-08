import { useEffect, useState } from 'preact/hooks';
import { Banner, Button, Card, Chip, EmptyState, TopBar } from '../components';
import { profile } from '../../state/app';
import { due, refreshAll, states, streak } from '../../state/progress';
import { planSession, type Plan, type Segment } from '../../domain/planner';
import { destinations } from '../../journey/ref';
import { packIndex } from '../../content/store';
import { ROWS, kanaItemId } from '../../kana/data';
import { db } from '../../state/app';
import { backupReminderDue, getMeta } from '../../data';

const LABEL: Record<string, string> = {
  reviews: 'Reviews',
  remedial: 'Weak spots',
  kana: 'Kana',
  'new-scene': 'New scene',
  kanji: 'Kanji',
  listening: 'Listening',
  free: 'Free exploration',
};
const hrefFor = (s: Segment): string => {
  switch (s.kind) {
    case 'reviews':
    case 'remedial':
      return '#/review/session';
    case 'kana': {
      const [script, row] = (s.ref ?? 'hiragana/a').split('/');
      return `#/kana/${script}/${row}`;
    }
    case 'new-scene':
      return `#/scene/${s.ref}`;
    default:
      return '#/journey';
  }
};

export function Today() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [remind, setRemind] = useState(false);
  useEffect(() => {
    void (async () => {
      await refreshAll();
      const m = (await db().getAll('mastery')) as { id: string; state: string }[];
      const learned = new Set(m.filter((x) => x.state === 'learned').map((x) => x.id));
      const nextRow = ROWS.find((r) => !r.chars.every((c) => learned.has(`item:${kanaItemId(c.hira, 'hiragana')}`)));
      const open = destinations.find(
        (d) => states.value[d.id] === 'unlocked' && packIndex.value?.packs.some((p) => p.destinations.includes(d.id)),
      );
      setPlan(
        planSession({
          budgetMin: profile.value?.timeBudgetMin ?? 60,
          dueReviews: due.value,
          weakItemCount: 0,
          ...(nextRow ? { kanaRow: { id: nextRow.id, label: nextRow.label, script: 'hiragana' } } : {}),
          ...(open ? { nextScene: { id: open.id, estMinutes: 25, newVocab: 12, newGrammar: 1 } } : {}),
          newKanjiAvailable: 0,
          listeningAvailable: false,
          introducedToday: { vocab: 0, grammar: 0, kanji: 0 },
        }),
      );
      const [lastBackupAt, installedAt, lastGateAt] = await Promise.all(
        ['lastBackupAt', 'installedAt', 'lastGateAt'].map((k) => getMeta<number>(db(), k)),
      );
      setRemind(
        backupReminderDue(
          {
            ...(lastBackupAt !== undefined ? { lastBackupAt } : {}),
            ...(installedAt !== undefined ? { installedAt } : {}),
            ...(lastGateAt !== undefined ? { lastGateAt } : {}),
          },
          Date.now(),
        ),
      );
    })();
  }, []);
  const name = profile.value?.name;
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title={name ? `Hello, ${name}` : 'Today'} />
      <div class="stack">
        <div class="row">
          <Chip kind="info">
            Streak: {streak.value.current} day{streak.value.current === 1 ? '' : 's'}
          </Chip>
          <Chip>{due.value} due</Chip>
        </div>
        {remind && (
          <Banner kind="warn">
            Your progress lives only on this device. <a href="#/more/backup">Export a backup</a>.
          </Banner>
        )}
        {!plan ? (
          <p class="muted">Planning your session…</p>
        ) : plan.segments.length === 0 ? (
          <EmptyState title="Nothing planned" action={<Button href="#/kana">Learn kana</Button>}>
            No reviews are due and no lesson is open.
          </EmptyState>
        ) : (
          <Card>
            <h2>Today’s plan · {plan.totalMinutes} min</h2>
            <ol class="stack" style={{ paddingLeft: '1.2rem' }}>
              {plan.segments.map((s, i) => (
                <li key={i}>
                  <a href={hrefFor(s)}>
                    <strong>{LABEL[s.kind] ?? s.kind}</strong>
                  </a>{' '}
                  · {s.minutes} min{s.count ? ` · ${s.count} items` : ''}
                  {s.note ? <span class="muted"> · {s.note}</span> : null}
                </li>
              ))}
            </ol>
            {plan.notes.map((n) => (
              <p class="muted small" key={n}>
                {n}
              </p>
            ))}
          </Card>
        )}
        {!packIndex.value?.packs.length && (
          <Banner>
            No lesson chapters have been published yet, so the plan is kana and reviews only. See Progress for coverage.
          </Banner>
        )}
      </div>
    </main>
  );
}
