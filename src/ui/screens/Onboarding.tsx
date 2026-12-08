import { useEffect, useState } from 'preact/hooks';
import { Banner, Button, Card, Chip, Segmented } from '../components';
import { finishOnboarding, saveProfile, profile } from '../../state/app';
import { jaVoices, recheckVoices, speak, voiceStatus } from '../../audio/tts';
import {
  installEvent,
  isIOS,
  promptInstall,
  requestPersistence,
  standalone,
  storageStatus,
  type StorageStatus,
} from '../../state/platform';
import { navigate } from '../../router';

type Step = 'welcome' | 'time' | 'goals' | 'audio' | 'storage' | 'install';
const STEPS: Step[] = ['welcome', 'time', 'goals', 'audio', 'storage', 'install'];

export function Onboarding() {
  const [i, setI] = useState(0);
  const [budget, setBudget] = useState<60 | 75 | 90>(profile.value?.timeBudgetMin ?? 60);
  const [goals, setGoals] = useState<Record<string, string>>({ N3: '2027-07', N2: '2027-12', N5: '', N4: '' });
  const step = STEPS[i] as Step;
  const next = () => setI((n) => Math.min(STEPS.length - 1, n + 1));

  const saveAndFinish = async () => {
    await saveProfile({
      timeBudgetMin: budget,
      goalDates: Object.fromEntries(Object.entries(goals).map(([k, v]) => [k, v || null])),
    });
    await finishOnboarding();
    navigate('/');
  };

  return (
    <main class="page full" id="main" tabIndex={-1}>
      <p class="muted small" aria-live="polite">
        Step {i + 1} of {STEPS.length}
      </p>
      {step === 'welcome' && (
        <div class="stack">
          <h1>Nihon Journey</h1>
          <p lang="ja" class="ja jp-line">
            日本の旅へようこそ。
          </p>
          <p>
            Learn Japanese by travelling through Japan: you land at Narita, find your way, and slowly settle in. Lessons
            work offline and everything you do is stored only on this device.
          </p>
          <Banner>
            This app does not score your pronunciation. Where it uses speech recognition (optional) it only shows what
            the browser heard.
          </Banner>
          <Button block onClick={next}>
            Start
          </Button>
          <Button block kind="secondary" href="#/more/backup">
            Restore from a backup file
          </Button>
        </div>
      )}
      {step === 'time' && (
        <div class="stack">
          <h1>Daily time</h1>
          <p>How long can you study on a normal day? The daily plan is built to fit. You can change this later.</p>
          <Segmented
            label="Minutes per day"
            value={budget}
            onChange={setBudget}
            options={[
              { value: 60, label: '60' },
              { value: 75, label: '75' },
              { value: 90, label: '90' },
            ]}
          />
          <Button block onClick={next}>
            Continue
          </Button>
        </div>
      )}
      {step === 'goals' && (
        <div class="stack">
          <h1>Goal dates</h1>
          <p>
            Optional targets for the JLPT. Dates are targets only: the Progress screen compares them with your real pace
            and tells you honestly whether they look reachable. Nothing is sped up or skipped to fit them.
          </p>
          <p class="muted small">The 2027 test dates are not confirmed yet; July and December are assumptions.</p>
          {(['N5', 'N4', 'N3', 'N2'] as const).map((l) => (
            <div class="field" key={l}>
              <label for={`g-${l}`}>{l} target month</label>
              <input
                id={`g-${l}`}
                type="month"
                value={goals[l]}
                onInput={(e) => setGoals({ ...goals, [l]: (e.target as HTMLInputElement).value })}
              />
            </div>
          ))}
          <Button block onClick={next}>
            Continue
          </Button>
        </div>
      )}
      {step === 'audio' && <AudioStep onNext={next} />}
      {step === 'storage' && <StorageStep onNext={next} />}
      {step === 'install' && <InstallStep onDone={() => void saveAndFinish()} />}
    </main>
  );
}

function AudioStep({ onNext }: { onNext: () => void }) {
  const [msg, setMsg] = useState('');
  const status = voiceStatus.value;
  useEffect(() => recheckVoices(), []);
  const test = async () => {
    setMsg('');
    try {
      await speak('こんにちは。日本へようこそ。');
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  return (
    <div class="stack">
      <h1>Sound check</h1>
      <p>Spoken Japanese comes from a voice on your device unless an audio clip is bundled with a lesson.</p>
      {status === 'loading' && <Banner>Looking for Japanese voices…</Banner>}
      {status === 'ok' && (
        <Banner kind="ok">
          Japanese voice found: {jaVoices.value[0]?.name} ({jaVoices.value[0]?.lang}).
        </Banner>
      )}
      {status === 'none' && (
        <Banner kind="warn">
          No Japanese voice found. Install one in your device's text-to-speech or accessibility settings, then check
          again. Until then, audio buttons will show the text instead.
        </Banner>
      )}
      {status === 'unsupported' && (
        <Banner kind="warn">This browser has no speech synthesis. Lessons will show text only.</Banner>
      )}
      <div class="row">
        <Button kind="secondary" onClick={() => void test()} disabled={status === 'unsupported'}>
          ▶ Play test phrase
        </Button>
        <Button kind="ghost" onClick={recheckVoices}>
          Check again
        </Button>
      </div>
      {msg && <Banner kind="warn">{msg}</Banner>}
      <Button block onClick={onNext}>
        Continue
      </Button>
    </div>
  );
}

function StorageStep({ onNext }: { onNext: () => void }) {
  const [st, setSt] = useState<StorageStatus | null>(null);
  const [asked, setAsked] = useState<boolean | null | undefined>(undefined);
  useEffect(() => void storageStatus().then(setSt), [asked]);
  return (
    <div class="stack">
      <h1>Your data</h1>
      <p>
        Your progress lives only in this browser. Browsers can delete site data to free space, especially on iPhone when
        the app is not installed. Two defences: ask the browser to keep the data, and make a backup file regularly (the
        app reminds you every 7 days).
      </p>
      {st && (
        <Card>
          <p>Storage: {st.supported ? 'available' : 'not available'}</p>
          <p>Persistent: {st.persisted === null ? 'unknown' : st.persisted ? 'yes' : 'not yet'}</p>
          {st.usageMB !== null && st.quotaMB !== null && (
            <p class="muted small">
              Using {st.usageMB.toFixed(1)} MB of about {Math.round(st.quotaMB)} MB
            </p>
          )}
        </Card>
      )}
      <Button kind="secondary" onClick={() => void requestPersistence().then(setAsked)}>
        Ask the browser to keep my data
      </Button>
      {asked === true && <Banner kind="ok">The browser agreed to keep your data.</Banner>}
      {asked === false && (
        <Banner kind="warn">
          The browser did not grant persistence. This is common before the app is installed; installing often helps.
          Backups matter more in this case.
        </Banner>
      )}
      {asked === null && <Banner kind="warn">This browser cannot be asked. Use backups.</Banner>}
      <Button block onClick={onNext}>
        Continue
      </Button>
    </div>
  );
}

function InstallStep({ onDone }: { onDone: () => void }) {
  const ios = isIOS();
  return (
    <div class="stack">
      <h1>Install the app</h1>
      <p>Installing gives you an app icon, offline use, and better protection for your data.</p>
      {standalone.value && (
        <Banner kind="ok">
          Already installed.
          <Chip kind="ok">installed</Chip>
        </Banner>
      )}
      {!standalone.value && installEvent.value && (
        <Button block onClick={() => void promptInstall()}>
          Install on this device
        </Button>
      )}
      {!standalone.value && !installEvent.value && ios && (
        <Card>
          <h2>iPhone or iPad</h2>
          <ol>
            <li>Open this page in Safari.</li>
            <li>Tap the Share button.</li>
            <li>Choose “Add to Home Screen”, then open the new icon.</li>
          </ol>
        </Card>
      )}
      {!standalone.value && !installEvent.value && !ios && (
        <p class="muted">
          If your browser supports installing, look for “Install app” or “Add to Home screen” in its menu. You can also
          keep using it in the browser.
        </p>
      )}
      <Button block onClick={onDone}>
        Finish setup
      </Button>
    </div>
  );
}
