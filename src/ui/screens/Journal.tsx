import { useEffect, useState } from 'preact/hooks';
import { Button, Card, Chip, EmptyState, TopBar } from '../components';
import { db } from '../../state/app';
import { ACHIEVEMENTS } from '../../domain/achievements';
import { earned, refreshAll } from '../../state/progress';
import type { JournalRecord } from '../../data/schema';

const fmt = (ts: number) => new Date(ts).toLocaleDateString();

export function Journal() {
  const [rows, setRows] = useState<JournalRecord[]>([]);
  const [text, setText] = useState('');
  const load = async () => setRows(((await db().getAll('journal')) as JournalRecord[]).sort((a, b) => b.ts - a.ts));
  useEffect(() => {
    void refreshAll().then(load);
  }, []);
  const have = new Map(earned.value.map((a) => [a.id, a.earnedAt]));
  const stamps = rows.filter((r) => r.kind === 'stamp');
  const entries = rows.filter((r) => r.kind !== 'stamp');
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Journey log" back="#/more" />
      <div class="stack">
        <Card>
          <h2>Achievements</h2>
          <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
            {ACHIEVEMENTS.map((a) => (
              <li key={a.id}>
                <strong>{a.title}</strong>{' '}
                {have.has(a.id) ? <Chip kind="ok">earned {fmt(have.get(a.id) ?? 0)}</Chip> : <Chip>not yet</Chip>}
                <br />
                <span class="muted small">{a.description}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2>Stamps</h2>
          {stamps.length === 0 ? (
            <p class="muted">A stamp is added each time you master a destination.</p>
          ) : (
            <ul>
              {stamps.map((s) => (
                <li key={s.id}>
                  {s.text} <span class="muted small">{fmt(s.ts)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2>Notes</h2>
          <form
            class="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              void db()
                .add('journal', { ts: Date.now(), kind: 'entry', text: text.trim() })
                .then(() => (setText(''), load()));
            }}
          >
            <div class="field">
              <label for="note">Write a note for yourself</label>
              <textarea
                id="note"
                rows={3}
                value={text}
                onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
              />
            </div>
            <Button type="submit" disabled={!text.trim()}>
              Save note
            </Button>
          </form>
          {entries.length === 0 ? (
            <EmptyState title="No notes yet" />
          ) : (
            <ul class="stack">
              {entries.map((n) => (
                <li key={n.id}>
                  <span class="muted small">{fmt(n.ts)}</span>
                  <br />
                  {n.text}{' '}
                  <button
                    class="btn ghost"
                    onClick={() =>
                      void db()
                        .delete('journal', n.id as number)
                        .then(load)
                    }
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p class="muted small">Notes stay on this device and are included in backups.</p>
        </Card>
      </div>
    </main>
  );
}
