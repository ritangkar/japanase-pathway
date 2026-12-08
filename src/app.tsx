import { route } from './router';
import { needRefresh, offlineReady, applyUpdate } from './sw-register';
import { APP_VERSION } from './util/version';

function Shell() {
  return (
    <main id="main" tabIndex={-1}>
      <h1>Nihon Journey</h1>
      <p lang="ja" class="ja">
        日本の旅
      </p>
      <p>
        The app shell is installed. Lessons, the journey map and reviews arrive in later phases; nothing here is a
        placeholder for them yet.
      </p>
      <dl class="status">
        <dt>Version</dt>
        <dd>{APP_VERSION}</dd>
        <dt>Offline</dt>
        <dd>{offlineReady.value ? 'Ready: the app opens without a connection.' : 'Preparing offline copy…'}</dd>
      </dl>
    </main>
  );
}

function NotFound({ path }: { path: string }) {
  return (
    <main id="main" tabIndex={-1}>
      <h1>Page not found</h1>
      <p>
        There is no page at <code>{path}</code>.
      </p>
      <a href="#/">Back to start</a>
    </main>
  );
}

function UpdatePrompt() {
  if (!needRefresh.value) return null;
  return (
    <div class="toast" role="status">
      <span>A new version is available.</span>
      <button type="button" onClick={() => void applyUpdate()}>
        Update now
      </button>
    </div>
  );
}

export function App() {
  const { path } = route.value;
  return (
    <>
      <a class="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      {path === '/' ? <Shell /> : <NotFound path={path} />}
      <UpdatePrompt />
    </>
  );
}
