import { useEffect, useMemo, useState } from 'preact/hooks';
import { Banner, Button, Card, Chip, Segmented, TopBar } from '../components';
import { settings } from '../../state/app';
import { refreshAll, states } from '../../state/progress';
import { chapters, destById } from '../../journey/ref';
import { shuffle } from '../../quiz/build';
import { checkEmail, NOT_CHECKED, type Audience, type CheckResult } from '../../work/emailRules';
import { assemble, SCENARIOS, type EmailScenario } from '../../work/emailScenarios';

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: 'superior', label: 'Manager' },
  { value: 'peer', label: 'Colleague' },
  { value: 'external', label: 'Client' },
];

/** A whole sentence as one ruby run cannot wrap on a phone, so the reading goes on its own line instead. */
function Line({ ja, reading }: { ja: string; reading: string }) {
  return (
    <span style={{ display: 'block', overflowWrap: 'anywhere' }}>
      <span lang="ja" class="ja">
        {ja}
      </span>
      {settings.value.furigana && reading && /[一-鿿々]/.test(ja) && (
        <span class="muted small" lang="ja" style={{ display: 'block' }} aria-hidden="true">
          {reading}
        </span>
      )}
    </span>
  );
}

async function copy(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  return false;
}

function Build({ scenario, onBack }: { scenario: EmailScenario; onBack: () => void }) {
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [wrong, setWrong] = useState<{ part: string; idx: number } | null>(null);
  const [name, setName] = useState('山田 太郎');
  const [copied, setCopied] = useState<'' | 'yes' | 'no'>('');
  const order = useMemo(
    () => Object.fromEntries(scenario.parts.map((p) => [p.id, shuffle(p.options.map((_o, i) => i))])),
    [scenario],
  );
  const done = scenario.parts.filter((p) => picks[p.id] !== undefined).length;
  const current = scenario.parts.find((p) => picks[p.id] === undefined);
  const mail = assemble(scenario, picks, name);
  return (
    <div class="stack">
      <Card>
        <h2>{scenario.title}</h2>
        <p>{scenario.situation}</p>
        <p class="muted small">
          Choose the line that fits each part. A wrong choice shows why and lets you try again. Parts done: {done} of{' '}
          {scenario.parts.length}.
        </p>
      </Card>
      {scenario.parts.map((p) => {
        if (picks[p.id] !== undefined) {
          const x = p.options[picks[p.id] as number];
          return (
            <Card key={p.id} flat>
              <h3>{p.label}</h3>
              <p>{x?.ja ? <Line ja={x.ja} reading={x.reading} /> : <span class="muted">(left empty)</span>}</p>
              <p class="muted small">{x?.why}</p>
            </Card>
          );
        }
        if (p !== current) return null;
        return (
          <Card key={p.id}>
            <h3>{p.label}</h3>
            <div class="stack" role="group" aria-label={p.label}>
              {(order[p.id] ?? []).map((i) => {
                const x = p.options[i];
                if (!x) return null;
                const isWrong = wrong?.part === p.id && wrong.idx === i;
                return (
                  <div key={i}>
                    <button
                      class="choice"
                      aria-label={x.ja || '(leave it empty)'}
                      onClick={() => {
                        if (x.ok) {
                          setPicks({ ...picks, [p.id]: i });
                          setWrong(null);
                        } else setWrong({ part: p.id, idx: i });
                      }}
                    >
                      {x.ja ? <Line ja={x.ja} reading={x.reading} /> : <span>(leave it empty)</span>}
                    </button>
                    {isWrong && <Banner kind="warn">Not this one. {x.why}</Banner>}
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
      {!current && (
        <Card>
          <h2>Your email</h2>
          <div class="field">
            <label for="em-name">Your name in the signature</label>
            <input
              id="em-name"
              type="text"
              value={name}
              onInput={(e) => setName((e.target as HTMLInputElement).value)}
            />
          </div>
          <p class="muted small">Subject</p>
          <p lang="ja">{mail.subject}</p>
          <pre lang="ja" class="ja" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
            {mail.body}
          </pre>
          <div class="row">
            <Button
              onClick={() => void copy(`${mail.subject}\n\n${mail.body}`).then((ok) => setCopied(ok ? 'yes' : 'no'))}
            >
              Copy email
            </Button>
            <Button kind="secondary" onClick={onBack}>
              Another scenario
            </Button>
          </div>
          {copied === 'yes' && <Banner kind="ok">Copied.</Banner>}
          {copied === 'no' && (
            <Banner kind="warn">This browser did not allow copying. Select the text above and copy it.</Banner>
          )}
        </Card>
      )}
    </div>
  );
}

function Check() {
  const [audience, setAudience] = useState<Audience>('superior');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [res, setRes] = useState<CheckResult | null>(null);
  return (
    <div class="stack">
      <Card>
        <h2>Check your own email</h2>
        <p class="muted small">
          Paste or type an email you wrote. It is checked on this device against a fixed list of business-email
          conventions. Nothing is sent anywhere, saved or scored.
        </p>
        <Segmented label="Who is it for?" value={audience} options={AUDIENCES} onChange={setAudience} />
        <div class="field">
          <label for="ec-subject">Subject (件名)</label>
          <input
            id="ec-subject"
            type="text"
            lang="ja"
            value={subject}
            onInput={(e) => setSubject((e.target as HTMLInputElement).value)}
          />
        </div>
        <div class="field">
          <label for="ec-body">Email body</label>
          <textarea
            id="ec-body"
            lang="ja"
            rows={10}
            value={body}
            onInput={(e) => setBody((e.target as HTMLTextAreaElement).value)}
          />
        </div>
        <Button onClick={() => setRes(checkEmail({ subject, body, audience }))}>Check email</Button>
      </Card>
      {res && (
        <Card>
          <h2>Result</h2>
          <p>
            {res.findings.filter((f) => f.level === 'fix').length} to fix,{' '}
            {res.findings.filter((f) => f.level === 'note').length} to consider, {res.passed.length} checks passed.
          </p>
          {res.findings.length === 0 && <Banner kind="ok">No rule found a problem.</Banner>}
          <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
            {res.findings.map((x) => (
              <li key={x.id}>
                <Card flat>
                  <Chip kind={x.level === 'fix' ? 'bad' : 'info'}>{x.level === 'fix' ? 'Fix' : 'Consider'}</Chip>{' '}
                  <strong>{x.title}</strong>
                  {x.seen && (
                    <p>
                      Found: <span lang="ja">{x.seen}</span>
                    </p>
                  )}
                  <p class="muted small">{x.why}</p>
                  {x.better && (
                    <p>
                      Try: <span lang="ja">{x.better}</span>
                    </p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
          {res.passed.length > 0 && (
            <>
              <h3>Passed</h3>
              <ul>
                {res.passed.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          )}
          <h3>Not checked</h3>
          <ul class="muted small">
            {NOT_CHECKED.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** Business email practice. Opens with module P09 (Business email); it is rule-based and never changes mastery. */
export function Email() {
  useEffect(() => void refreshAll(), []);
  const mod = destById('P09');
  const open = states.value['P09'] !== undefined && states.value['P09'] !== 'locked';
  const [mode, setMode] = useState<'build' | 'check'>('build');
  const [sel, setSel] = useState<EmailScenario | null>(null);
  const gateTitle = chapters.find((c) => c.gate === mod?.unlock.requires)?.title ?? 'the earlier chapter';
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Email composer" back="#/journey" />
      {!open ? (
        <Banner>
          The email composer opens together with module P09 (Business email), once you pass the {gateTitle} gate.
        </Banner>
      ) : (
        <div class="stack">
          <Banner>
            Rule-based practice for the common conventions of Japanese business email. It is not a language model: it
            cannot judge grammar or meaning, and the sample lines are not yet reviewed by a native speaker. It does not
            affect your mastery or progress.
          </Banner>
          <Segmented
            label="Mode"
            value={mode}
            options={[
              { value: 'build', label: 'Build an email' },
              { value: 'check', label: 'Check mine' },
            ]}
            onChange={(v) => {
              setMode(v);
              setSel(null);
            }}
          />
          {mode === 'check' ? (
            <Check />
          ) : sel ? (
            <Build scenario={sel} onBack={() => setSel(null)} />
          ) : (
            <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
              {SCENARIOS.map((s) => (
                <li key={s.id}>
                  <button class="choice" onClick={() => setSel(s)}>
                    <span>
                      <strong>{s.title}</strong>
                      <span class="muted small">
                        {' '}
                        · to a {AUDIENCES.find((a) => a.value === s.audience)?.label.toLowerCase()}
                      </span>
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
