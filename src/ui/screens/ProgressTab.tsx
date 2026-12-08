import { useEffect, useState } from 'preact/hooks';
import { Banner, Card, Chip, TopBar } from '../components';
import { db } from '../../state/app';
import { destinations, levels } from '../../journey/ref';
import { refreshAll, states, streak, MIN_ACTIVE_MINUTES } from '../../state/progress';
import { packIndex } from '../../content/store';

interface Stats {
  learned: number;
  learning: number;
  reviews: number;
  minutes: number;
  days: number;
}

export function ProgressTab() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    void (async () => {
      await refreshAll();
      const mastery = (await db().getAll('mastery')) as { id: string; type: string; state: string }[];
      const items = mastery.filter((m) => m.type === 'item');
      const sessions = (await db().getAll('sessions')) as { minutesActive: number }[];
      setS({
        learned: items.filter((m) => m.state === 'learned').length,
        learning: items.filter((m) => m.state === 'learning').length,
        reviews: await db().count('reviews'),
        minutes: sessions.reduce((n, x) => n + x.minutesActive, 0),
        days: sessions.filter((x) => x.minutesActive > 0).length,
      });
    })();
  }, []);
  const mastered = destinations.filter((d) => states.value[d.id] === 'mastered').length;
  const authored = new Set(
    (packIndex.value?.packs ?? []).flatMap((p) => p.destinations).filter((d) => d.startsWith('D')),
  );
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Progress" />
      <div class="stack">
        <Card>
          <h2>Your study</h2>
          {s ? (
            <dl class="status">
              <dt>Items learned</dt>
              <dd>{s.learned}</dd>
              <dt>In progress</dt>
              <dd>{s.learning}</dd>
              <dt>Answers given</dt>
              <dd>{s.reviews}</dd>
              <dt>Active time</dt>
              <dd>
                {(s.minutes / 60).toFixed(1)} h over {s.days} day{s.days === 1 ? '' : 's'}
              </dd>
              <dt>Streak</dt>
              <dd>
                {streak.value.current} (best {streak.value.longest}); a day counts at {MIN_ACTIVE_MINUTES}+ active
                minutes
              </dd>
            </dl>
          ) : (
            <p class="muted">Loading…</p>
          )}
          <p class="muted small">
            “Learned” means stable in memory and answered correctly on at least two different days.
          </p>
        </Card>
        <Card>
          <h2>Journey</h2>
          <p>
            {mastered} of {destinations.length} destinations mastered. <Chip>{authored.size} have lesson content</Chip>
          </p>
          {authored.size === 0 && (
            <Banner>
              No chapter content is published yet, so no destination can be mastered. Kana and reviews are available.
            </Banner>
          )}
        </Card>
        <Card>
          <h2>Practice mock</h2>
          <p class="muted">
            Vocabulary, grammar and listening items from your downloaded chapters. Not an official test.
          </p>
          <a class="btn secondary" href="#/mock">
            Start a practice mock
          </a>{' '}
          <a class="btn secondary" href="#/exam">
            Exam-style mock (N5 to N2)
          </a>
        </Card>
        <Card>
          <h2>JLPT levels</h2>
          <p class="muted">
            Study-hour figures below are third-party estimates for learners starting from zero, not predictions for you.
            Your own hours logged: {s ? (s.minutes / 60).toFixed(1) : '…'}. Projected dates and your goal status are on
            the <a href="#/progress/jlpt">JLPT screen</a>.
          </p>
          <ul>
            {levels.map((l) => (
              <li key={l.level}>
                {l.level}: roughly {l.hoursThirdParty} h, {l.kanjiRange} kanji, {l.vocabRange} words
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
