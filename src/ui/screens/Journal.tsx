import { useEffect, useState } from 'preact/hooks';
import { Button, Card, Chip, EmptyState, TopBar } from '../components';
import { db } from '../../state/app';
import { ACHIEVEMENTS } from '../../domain/achievements';
import { earned, refreshAll } from '../../state/progress';
import type { JournalRecord } from '../../data/schema';

/** Shrinks a photo to at most 800 px and re-encodes it as JPEG so it stays small enough to keep and back up. */
async function shrinkPhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k));
  c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext('2d');
  if (!g) throw new Error('This browser cannot resize pictures.');
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL('image/jpeg', 0.7);
}

const fmt = (ts: number) => new Date(ts).toLocaleDateString();

export function Journal() {
  const [rows, setRows] = useState<JournalRecord[]>([]);
  const [text, setText] = useState('');
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoErr, setPhotoErr] = useState('');
  const load = async () => setRows(((await db().getAll('journal')) as JournalRecord[]).sort((a, b) => b.ts - a.ts));
  useEffect(() => {
    void refreshAll().then(load);
  }, []);
  const have = new Map(earned.value.map((a) => [a.id, a.earnedAt]));
  const stamps = rows.filter((r) => r.kind === 'stamp');
  const entries = rows.filter((r) => r.kind === 'entry');
  const memories = rows.filter((r) => r.kind === 'memory');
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
          <h2>Memories</h2>
          <p class="muted small">
            Keep a photo from the real world next to the Japanese you met there. Pictures are shrunk, stay on this
            device and are included in backups (they make the backup file larger). Audio memories are not built.
          </p>
          <form
            class="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!photo) return;
              void db()
                .add('journal', { ts: Date.now(), kind: 'memory', text: caption.trim() || 'Photo', photo })
                .then(() => (setPhoto(null), setCaption(''), load()));
            }}
          >
            <div class="field">
              <label for="mem-photo">Choose a photo</label>
              <input
                id="mem-photo"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = (e.target as HTMLInputElement).files?.[0];
                  setPhotoErr('');
                  if (f)
                    void shrinkPhoto(f)
                      .then(setPhoto)
                      .catch((err: Error) => (setPhoto(null), setPhotoErr(err.message)));
                }}
              />
            </div>
            {photoErr && <p role="alert">Could not read that picture: {photoErr}</p>}
            {photo && <img src={photo} alt="Preview of the chosen photo" style={{ maxWidth: '100%' }} />}
            <div class="field">
              <label for="mem-caption">What it shows (also its description)</label>
              <input
                id="mem-caption"
                type="text"
                value={caption}
                onInput={(e) => setCaption((e.target as HTMLInputElement).value)}
              />
            </div>
            <Button type="submit" disabled={!photo}>
              Save memory
            </Button>
          </form>
          {memories.length > 0 && (
            <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
              {memories.map((m) => (
                <li key={m.id}>
                  {m.photo && <img src={m.photo} alt={m.text} style={{ maxWidth: '100%', borderRadius: 8 }} />}
                  <br />
                  <span class="muted small">{fmt(m.ts)}</span> {m.text}{' '}
                  <button
                    class="btn ghost"
                    onClick={() =>
                      void db()
                        .delete('journal', m.id as number)
                        .then(load)
                    }
                  >
                    Delete
                  </button>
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
