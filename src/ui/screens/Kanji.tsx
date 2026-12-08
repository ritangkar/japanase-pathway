import { useEffect, useState } from 'preact/hooks';
import { AudioControls, AudioNotice, Banner, Button, Card, EmptyState, Ja, TopBar } from '../components';
import { QuizRunner, QuizSummary, type QuizResult } from '../Quiz';
import { loadedPacks, lookup, mediaUrl } from '../../content/store';
import { kanjiQuestion, shuffle, type Question } from '../../quiz/build';
import type { KanjiItem } from '../../content/types';
import type { Skill } from '../../data/schema';

const SKILLS: Skill[] = ['recognise', 'recall'];

export function KanjiList() {
  void loadedPacks.value;
  const all = [...lookup().kanji.values()];
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Kanji" back="#/review" />
      <div class="stack">
        {all.length === 0 ? (
          <EmptyState title="No kanji installed">Download a chapter from the Journey tab to see its kanji.</EmptyState>
        ) : (
          <>
            <Button block href="#/kanji/practise">
              Practise {all.length} kanji
            </Button>
            <Banner>
              Meanings and readings were written for this app and have not been reviewed by a native speaker. Stroke
              order is from KanjiVG.
            </Banner>
            <ul
              class="kanji-grid"
              style={{ listStyle: 'none', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '8px' }}
            >
              {all.map((k) => (
                <li key={k.id}>
                  <a
                    class="btn secondary"
                    lang="ja"
                    href={`#/kanji/${encodeURIComponent(k.character)}`}
                    aria-label={`${k.character}, ${k.meanings[0]}`}
                  >
                    {k.character}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}

function packOf(k: KanjiItem): string | undefined {
  return Object.values(loadedPacks.value).find((p) => p.kanji.some((x) => x.id === k.id))?.packId;
}

export function KanjiDetail({ ch }: { ch: string }) {
  void loadedPacks.value;
  const k = lookup().kanji.get(`kanji:${ch}`);
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!k?.strokeData) return;
    const pack = packOf(k);
    if (pack) void mediaUrl(pack, 'img', `img:kvg-${k.strokeData.slice(4)}`).then(setUrl);
  }, [k?.id]);
  if (!k)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title="Kanji" back="#/kanji" />
        <EmptyState title="Not installed">That kanji is not in an installed chapter.</EmptyState>
      </main>
    );
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title={k.character} back="#/kanji" />
      <div class="stack">
        <Card>
          <p class="jp-big ja" lang="ja" style={{ textAlign: 'center' }}>
            {k.character}
          </p>
          <p>{k.meanings.join('; ')}</p>
          <dl class="status">
            <dt>On readings</dt>
            <dd lang="ja">{k.readings.on.join('、') || 'none'}</dd>
            <dt>Kun readings</dt>
            <dd lang="ja">{k.readings.kun.join('、') || 'none'}</dd>
            <dt>Strokes</dt>
            <dd>{k.strokeCount}</dd>
          </dl>
        </Card>
        {url && (
          <Card>
            <h2>Stroke order</h2>
            <img
              src={url}
              alt={`Stroke order of ${k.character}: ${k.strokeCount} strokes, numbered in order`}
              style={{ width: '100%', maxWidth: '240px' }}
            />
            <p class="muted small">KanjiVG, CC BY-SA 3.0.</p>
          </Card>
        )}
        <Card>
          <h2>Words</h2>
          {k.examples.map((e) => (
            <div key={e.vocab} class="row between">
              <Ja text={e.word} reading={e.reading} />
              <AudioControls text={e.reading} label="Hear" />
            </div>
          ))}
          <AudioNotice />
        </Card>
      </div>
    </main>
  );
}

export function KanjiPractise() {
  void loadedPacks.value;
  const [qs, setQs] = useState<Question[] | null>(null);
  const [res, setRes] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const all = [...lookup().kanji.values()];
    const picked = shuffle(all).slice(0, 15);
    setRes(null);
    setQs(
      picked.flatMap((k) => {
        const q = kanjiQuestion(k, all, SKILLS[Math.floor(Math.random() * SKILLS.length)] ?? 'recognise');
        return q ? [q] : [];
      }),
    );
  }, [round, Object.keys(loadedPacks.value).length]);
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Kanji practice" back="#/kanji" />
      <div class="stack">
        {!qs ? (
          <p class="muted">Loading…</p>
        ) : qs.length === 0 ? (
          <EmptyState title="Nothing to practise" action={<Button href="#/journey">Open the journey</Button>}>
            Download a chapter first.
          </EmptyState>
        ) : res ? (
          <QuizSummary r={res} back="#/kanji" again={() => setRound(round + 1)} />
        ) : (
          <QuizRunner key={round} questions={qs} onDone={setRes} requiredSkills={() => SKILLS} />
        )}
      </div>
    </main>
  );
}
