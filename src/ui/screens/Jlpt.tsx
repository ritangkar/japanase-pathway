import { useEffect, useState } from 'preact/hooks';
import { Banner, Card, Chip, TopBar } from '../components';
import { db, profile } from '../../state/app';
import { levels } from '../../journey/ref';
import { goalStatus, paceHoursPerDay, parseRange, project, type GoalStatus } from '../../domain/jlpt';
import { today } from '../../state/activity';

interface Coverage {
  levels: {
    level: string;
    grammar: { target: number; authored: number };
    vocabulary: { targetRange: [number, number]; authored: number };
    kanji: { targetRange: [number, number]; authored: number };
  }[];
}

const STATUS_TEXT: Record<GoalStatus, string> = {
  'no-goal': 'No goal month set.',
  'no-data': 'Study at least five days to see how your pace compares.',
  reachable: 'At your recent pace the hours would be reached before this month, even at the high end of the range.',
  stretch: 'At your recent pace only the low end of the range would be reached by this month.',
  unlikely: 'At your recent pace the hours would not be reached by this month. Adjust the goal or the pace.',
  passed: 'This month has already passed.',
};

export function Jlpt() {
  const [hours, setHours] = useState<number | null>(null);
  const [pace, setPace] = useState<ReturnType<typeof paceHoursPerDay> | null>(null);
  const [cov, setCov] = useState<Coverage | null | 'offline'>(null);
  useEffect(() => {
    void (async () => {
      const sessions = (await db().getAll('sessions')) as { date: string; minutesActive: number }[];
      setHours(sessions.reduce((n, s) => n + s.minutesActive, 0) / 60);
      setPace(paceHoursPerDay(sessions, today()));
      try {
        const r = await fetch(`${import.meta.env.BASE_URL}coverage.json`);
        setCov(r.ok ? ((await r.json()) as Coverage) : 'offline');
      } catch {
        setCov('offline');
      }
    })();
  }, []);
  const goals = profile.value?.goalDates ?? {};
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="JLPT" back="#/progress" />
      <div class="stack">
        <Banner>
          Hour ranges are third-party estimates for learners starting from zero. They are not an official requirement,
          and this app cannot tell you whether you would pass. The app only counts time spent inside it, so real study
          is usually higher.
        </Banner>
        <p class="muted small">
          Official test dates for 2027 are not confirmed here. Check the JLPT organisers before you book. Goal months
          below are your own targets.
        </p>
        {levels.map((l) => {
          const range = parseRange(l.hoursThirdParty);
          const proj = hours !== null && pace ? project(hours, range, pace, today()) : null;
          const goal = goals[l.level];
          const c = cov && cov !== 'offline' ? cov.levels.find((x) => x.level === l.level) : undefined;
          return (
            <Card key={l.level}>
              <h2>{l.level}</h2>
              <dl class="status">
                <dt>Third-party estimate</dt>
                <dd>{l.hoursThirdParty} h of study</dd>
                <dt>Your logged hours</dt>
                <dd>{hours === null ? '…' : hours.toFixed(1)} h in this app</dd>
                {proj && (
                  <>
                    <dt>Hours left to the range</dt>
                    <dd>
                      {Math.round(proj.remaining[0])} to {Math.round(proj.remaining[1])} h
                    </dd>
                    <dt>At your recent pace</dt>
                    <dd>
                      {proj.dates
                        ? `${proj.dates[0]} to ${proj.dates[1]} (straight-line extrapolation, not a forecast)`
                        : 'not enough data yet'}
                    </dd>
                  </>
                )}
                <dt>Content in this app</dt>
                <dd>
                  {c ? (
                    <>
                      grammar {c.grammar.authored}/{c.grammar.target}; words {c.vocabulary.authored} of{' '}
                      {c.vocabulary.targetRange[0]}–{c.vocabulary.targetRange[1]}; kanji {c.kanji.authored} of{' '}
                      {c.kanji.targetRange[0]}–{c.kanji.targetRange[1]}
                    </>
                  ) : cov === 'offline' ? (
                    'coverage list not available offline'
                  ) : (
                    '…'
                  )}
                </dd>
              </dl>
              {c && c.grammar.authored < c.grammar.target && (
                <Chip kind="bad">Not enough content yet to study this level here</Chip>
              )}
              {proj && goal ? (
                <p>
                  Goal {goal}: {STATUS_TEXT[goalStatus(goal, proj, today())]}
                </p>
              ) : (
                <p class="muted">{STATUS_TEXT['no-goal']}</p>
              )}
            </Card>
          );
        })}
      </div>
    </main>
  );
}
