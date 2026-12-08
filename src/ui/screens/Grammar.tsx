import { AudioControls, AudioNotice, Banner, Card, EmptyState, Ja, TopBar } from '../components';
import { lookup, loadedPacks } from '../../content/store';

/** Reference list of every grammar point in the installed chapters, with examples. */
export function GrammarLibrary({ id }: { id?: string }) {
  void loadedPacks.value;
  const { grammar, sentences } = lookup();
  const all = [...grammar.values()].sort((a, b) => a.id.localeCompare(b.id));
  const g = id ? grammar.get(`grammar:${id}`) : undefined;
  if (id && !g)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title="Grammar" back="#/grammar" />
        <EmptyState title="Not installed">That grammar point is not in an installed chapter.</EmptyState>
      </main>
    );
  if (g)
    return (
      <main class="page" id="main" tabIndex={-1}>
        <TopBar title={g.id.replace('grammar:', '')} back="#/grammar" />
        <div class="stack">
          <Card>
            <h2 lang="ja">{g.pattern}</h2>
            <p>{g.summary}</p>
            {g.notes.map((n, i) => (
              <p class="muted" key={i}>
                {n.text}
              </p>
            ))}
            <p class="muted small">
              First taught in {g.firstScene}. Content status: {g.reviewStatus}.
            </p>
          </Card>
          {g.examples.map((sid) => {
            const s = sentences.get(sid);
            return s ? (
              <Card key={sid}>
                <Ja text={s.ja} reading={s.reading} />
                <p class="muted">{s.en}</p>
                <AudioControls text={s.reading || s.ja} />
              </Card>
            ) : null;
          })}
          <AudioNotice />
        </div>
      </main>
    );
  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Grammar" back="#/review" />
      <div class="stack">
        {all.length === 0 ? (
          <EmptyState title="No grammar installed">
            Download a chapter from the Journey tab to see its grammar.
          </EmptyState>
        ) : (
          <>
            <Banner>
              Japanese text here was written with AI assistance and has not been reviewed by a native speaker.
            </Banner>
            <ul class="stack" style={{ listStyle: 'none', padding: 0 }}>
              {all.map((x) => (
                <li key={x.id}>
                  <a
                    class="card"
                    style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
                    href={`#/grammar/${x.id.replace('grammar:', '')}`}
                  >
                    <strong lang="ja">{x.pattern}</strong>
                    <span class="muted small"> · {x.id.replace('grammar:', '')}</span>
                    <br />
                    <span class="muted">{x.summary}</span>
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
