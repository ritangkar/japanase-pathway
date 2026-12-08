import { useEffect, useState } from 'preact/hooks';
import { Banner, Button, Card, Chip, Segmented, Switch, TopBar } from '../components';
import { profile, saveProfile, saveSetting, settings, type RomajiMode, type ThemeChoice } from '../../state/app';
import { jaVoices, recheckVoices, speak, voiceStatus } from '../../audio/tts';
import { requestPersistence, storageStatus, standalone, type StorageStatus } from '../../state/platform';
import { needRefresh, applyUpdate, offlineReady } from '../../sw-register';
import { APP_VERSION } from '../../util/version';
import { packIndex } from '../../content/store';

export function More() {
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="More" />
      <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
        {[
          ['#/more/settings', 'Settings', 'Profile, audio, display, review, storage'],
          ['#/more/journal', 'Journey log', 'Achievements, stamps and your notes'],
          ['#/more/backup', 'Backup and restore', 'Export and import your progress'],
          ['#/more/about', 'About and attributions', 'Version, licences, what this app does not do'],
        ].map(([href, t, d]) => (
          <li key={href}>
            <a class="card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} href={href}>
              <h2 style={{ margin: 0 }}>{t}</h2>
              <span class="muted">{d}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function Settings() {
  const s = settings.value;
  const p = profile.value;
  const [st, setSt] = useState<StorageStatus | null>(null);
  const [persistMsg, setPersistMsg] = useState('');
  const [voiceMsg, setVoiceMsg] = useState('');
  useEffect(() => void storageStatus().then(setSt), [persistMsg]);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Settings" back="#/more" />
      <div class="stack">
        <Card>
          <h2>Profile</h2>
          <p class="muted small">Changing these never resets progress.</p>
          <div class="field">
            <label for="p-name">Name (optional)</label>
            <input
              id="p-name"
              type="text"
              value={p?.name ?? ''}
              onChange={(e) => void saveProfile({ name: (e.target as HTMLInputElement).value })}
            />
          </div>
          <Segmented
            label="Minutes per day"
            value={p?.timeBudgetMin ?? 60}
            onChange={(v) => void saveProfile({ timeBudgetMin: v })}
            options={[
              { value: 60, label: '60' },
              { value: 75, label: '75' },
              { value: 90, label: '90' },
            ]}
          />
          {(['N5', 'N4', 'N3', 'N2'] as const).map((l) => (
            <div class="field" key={l}>
              <label for={`gd-${l}`}>{l} target month</label>
              <input
                id={`gd-${l}`}
                type="month"
                value={(p?.goalDates?.[l] as string | null) ?? ''}
                onChange={(e) =>
                  void saveProfile({
                    goalDates: { ...(p?.goalDates ?? {}), [l]: (e.target as HTMLInputElement).value || null },
                  })
                }
              />
            </div>
          ))}
        </Card>

        <Card>
          <h2>Audio</h2>
          <Segmented
            label="Default playback speed"
            value={s.audioSpeed}
            onChange={(v) => void saveSetting('audioSpeed', v)}
            options={[
              { value: 1, label: 'Normal (1.0×)' },
              { value: 0.7, label: 'Slow (0.7×)' },
            ]}
          />
          <p>
            Japanese voice:{' '}
            {voiceStatus.value === 'ok' ? (
              <Chip kind="ok">{jaVoices.value[0]?.name}</Chip>
            ) : voiceStatus.value === 'loading' ? (
              <Chip>checking…</Chip>
            ) : (
              <Chip kind="bad">{voiceStatus.value === 'none' ? 'none installed' : 'not supported'}</Chip>
            )}
          </p>
          {voiceStatus.value === 'none' && (
            <Banner kind="warn">
              Install a Japanese voice in your device's text-to-speech or accessibility settings, then press “Check
              again”.
            </Banner>
          )}
          <div class="row">
            <Button
              kind="secondary"
              onClick={() =>
                void speak('日本語を勉強しています。').then(
                  () => setVoiceMsg(''),
                  (e: Error) => setVoiceMsg(e.message),
                )
              }
            >
              ▶ Test voice
            </Button>
            <Button kind="ghost" onClick={recheckVoices}>
              Check again
            </Button>
          </div>
          {voiceMsg && <Banner kind="warn">{voiceMsg}</Banner>}
        </Card>

        <Card>
          <h2>Display</h2>
          <div class="field">
            <label for="theme">Theme</label>
            <select
              id="theme"
              value={s.theme}
              onChange={(e) => void saveSetting('theme', (e.target as HTMLSelectElement).value as ThemeChoice)}
            >
              <option value="system">Follow system</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="contrast">High contrast</option>
            </select>
          </div>
          <div class="field">
            <label for="scale">Text size: {s.textScale}%</label>
            <input
              id="scale"
              type="range"
              min={100}
              max={200}
              step={10}
              value={s.textScale}
              onInput={(e) => void saveSetting('textScale', Number((e.target as HTMLInputElement).value))}
            />
          </div>
          <Switch
            label="Show furigana over kanji"
            checked={s.furigana}
            onChange={(v) => void saveSetting('furigana', v)}
          />
          <div class="field">
            <label for="romaji">Romaji</label>
            <select
              id="romaji"
              value={s.romaji}
              onChange={(e) => void saveSetting('romaji', (e.target as HTMLSelectElement).value as RomajiMode)}
            >
              <option value="auto">Only for kana I have not learned yet</option>
              <option value="always">Always show</option>
              <option value="off">Never show</option>
            </select>
          </div>
          <Switch
            label="Reduce motion"
            checked={s.reduceMotion}
            onChange={(v) => void saveSetting('reduceMotion', v)}
            hint="The system setting is respected as well."
          />
        </Card>

        <Card>
          <h2>Reviews</h2>
          <div class="field">
            <label for="ret">Target recall: {Math.round(s.desiredRetention * 100)}%</label>
            <input
              id="ret"
              type="range"
              min={0.8}
              max={0.95}
              step={0.01}
              value={s.desiredRetention}
              onInput={(e) => void saveSetting('desiredRetention', Number((e.target as HTMLInputElement).value))}
            />
            <span class="muted small">Higher means more reviews. 90% is the default.</span>
          </div>
        </Card>

        <Card>
          <h2>Storage</h2>
          <p>Installed: {standalone.value ? 'yes' : 'no (running in the browser)'}</p>
          {st && (
            <>
              <p>Persistent storage: {st.persisted === null ? 'unknown' : st.persisted ? 'granted' : 'not granted'}</p>
              {st.usageMB !== null && (
                <p class="muted small">
                  Using {st.usageMB.toFixed(1)} MB{st.quotaMB !== null ? ` of about ${Math.round(st.quotaMB)} MB` : ''}
                </p>
              )}
            </>
          )}
          <Button
            kind="secondary"
            onClick={() =>
              void requestPersistence().then((r) =>
                setPersistMsg(
                  r === null ? 'This browser cannot be asked.' : r ? 'Granted.' : 'The browser declined. Keep backups.',
                ),
              )
            }
          >
            Ask the browser to keep my data
          </Button>
          {persistMsg && <p>{persistMsg}</p>}
        </Card>

        <Card>
          <h2>App</h2>
          <p>Version {APP_VERSION}</p>
          {needRefresh.value ? (
            <Button block onClick={() => void applyUpdate()}>
              Update available: install now
            </Button>
          ) : (
            <p class="muted">You have the latest version that this device has seen.</p>
          )}
          <p class="muted small">In-app reminders only; the app never sends notifications.</p>
          <p class="muted small">Content packs published: {packIndex.value?.packs.length ?? 0}</p>
        </Card>
      </div>
    </main>
  );
}

export function About() {
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="About" back="#/more" />
      <div class="stack">
        <Card>
          <h2>Nihon Journey {APP_VERSION}</h2>
          <p>
            A personal, offline-first app for learning Japanese. No accounts, no analytics, no network calls except
            loading its own files.
          </p>
          <p data-testid="offline-status">
            {offlineReady.value ? 'Offline: ready. The app opens without a connection.' : 'Offline: preparing a copy…'}
          </p>
        </Card>
        <Card>
          <h2>What it does not do</h2>
          <ul>
            <li>
              It does not score your pronunciation. Speech recognition, where your browser has it, only shows what it
              heard.
            </li>
            <li>It does not use official JLPT material. Mock sections are original and are not official scores.</li>
            <li>
              It does not claim to prepare you for a test date. The Progress screen shows ranges and your measured pace.
            </li>
          </ul>
        </Card>
        <Card>
          <h2>Licences</h2>
          <p>
            Code: MIT. Original content: CC BY-SA 4.0. Third-party data keeps its own licence and is listed below as it
            is added.
          </p>
          <p class="muted">No third-party dictionary, kanji or audio data is bundled yet.</p>
          <p class="muted small">
            Japanese text in this app was written with AI assistance and has not been reviewed by a native speaker
            unless an item says so. Please report mistakes.
          </p>
        </Card>
      </div>
    </main>
  );
}
