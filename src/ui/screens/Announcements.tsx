import { useEffect, useState } from 'preact/hooks';
import { AudioControls, AudioNotice, Banner, Button, Card, Chip, Segmented, TopBar } from '../components';
import { refreshAll, states } from '../../state/progress';
import { chapters } from '../../journey/ref';
import { playText } from '../../audio/player';
import { voiceStatus } from '../../audio/tts';
import { ANNOUNCEMENTS, type Announcement } from '../../work/announcements';

type Mode = 'live' | 'practice';

function Run({ a, mode, onBack }: { a: Announcement; mode: Mode; onBack: () => void }) {
  const [plays, setPlays] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const noVoice = voiceStatus.value === 'none' || voiceStatus.value === 'unsupported';
  const answered = a.questions.every((_q, i) => picked[i] !== undefined);
  const heard = plays > 0 || noVoice;
  return (
    <div class="stack">
      <Card>
        <Chip kind="info">{a.setting}</Chip>
        <h2>{a.title}</h2>
        {mode === 'live' ? (
          <p class="muted small">
            Live: you hear it once, as at a station. Answer from what you caught. You see the text afterwards.
          </p>
        ) : (
          <p class="muted small">Practice: replay and slow playback are available.</p>
        )}
        {noVoice ? (
          <Banner kind="warn">
            This device has no Japanese voice, so there is no audio. The text is shown below so you can still read and
            answer.
          </Banner>
        ) : mode === 'live' ? (
          <Button
            disabled={plays > 0}
            onClick={() => {
              setPlays(plays + 1);
              void playText(a.ja, { speed: 1 });
            }}
          >
            {plays > 0 ? 'Played once' : '▶ Play announcement'}
          </Button>
        ) : (
          <div onClickCapture={() => setPlays((n) => n + 1)} role="presentation">
            <AudioControls text={a.ja} label="Announcement" />
          </div>
        )}
        <AudioNotice />
        {noVoice && (
          <p lang="ja" class="ja">
            {a.ja}
          </p>
        )}
      </Card>
      {heard &&
        a.questions.map((q, qi) => {
          const p = picked[qi];
          return (
            <Card key={qi}>
              <h3>{q.q}</h3>
              <div class="stack" role="group" aria-label={q.q}>
                {q.options.map((o, oi) => (
                  <button
                    key={oi}
                    class={`choice ${p !== undefined ? (oi === q.answer ? 'right' : oi === p ? 'wrong' : '') : ''}`}
                    disabled={p !== undefined}
                    onClick={() => setPicked({ ...picked, [qi]: oi })}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {p !== undefined && (
                <p class="muted">
                  {p === q.answer ? 'Correct. ' : 'Not quite. '}
                  {q.explain}
                </p>
              )}
            </Card>
          );
        })}
      {answered && (
        <Card>
          <h2>What it said</h2>
          <p lang="ja" class="ja">
            {a.ja}
          </p>
          <p class="muted small" lang="ja">
            {a.reading}
          </p>
          <p>{a.gist}</p>
          <h3>Words to listen for</h3>
          <ul>
            {a.keywords.map((k) => (
              <li key={k.ja}>
                <span lang="ja">{k.ja}</span> <span class="muted small">({k.reading})</span> {k.en}
              </li>
            ))}
          </ul>
          <div class="row">
            <Button kind="secondary" onClick={onBack}>
              Another announcement
            </Button>
          </div>
          {mode === 'live' && !noVoice && <AudioControls text={a.ja} label="Replay" />}
        </Card>
      )}
    </div>
  );
}

/** Announcement simulator. Opens after the first chapter gate. Nothing here is scored or saved. */
export function Announcements() {
  useEffect(() => void refreshAll(), []);
  const open = states.value['D201'] !== undefined && states.value['D201'] !== 'locked';
  const [mode, setMode] = useState<Mode>('live');
  const [sel, setSel] = useState<Announcement | null>(null);
  const gate = chapters[0]?.title ?? 'the first chapter';
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Announcements" back="#/review" />
      {!open ? (
        <Banner>The announcement simulator opens once you pass the {gate} gate.</Banner>
      ) : (
        <div class="stack">
          <Banner>
            Short station, train, shop, airport and emergency announcements read by your device’s Japanese voice. Real
            announcements are recorded, echoey and noisy; this is not, so it practises catching the content only. The
            lines are not yet reviewed by a native speaker. Nothing here is scored or saved.
          </Banner>
          <Segmented
            label="Mode"
            value={mode}
            onChange={(v) => {
              setMode(v);
              setSel(null);
            }}
            options={[
              { value: 'live', label: 'Live (one play)' },
              { value: 'practice', label: 'Practice' },
            ]}
          />
          {sel ? (
            <Run key={`${sel.id}-${mode}`} a={sel} mode={mode} onBack={() => setSel(null)} />
          ) : (
            <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
              {ANNOUNCEMENTS.map((a) => (
                <li key={a.id}>
                  <button class="choice" onClick={() => setSel(a)}>
                    <span>
                      <strong>{a.title}</strong>
                      <span class="muted small"> · {a.setting}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </main>
  );
}
