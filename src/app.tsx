import { route } from './router';
import { needRefresh, applyUpdate } from './sw-register';
import { dbError, onboarded, ready } from './state/app';
import { TabBar, Toast } from './ui/components';
import { Onboarding } from './ui/screens/Onboarding';
import { Today } from './ui/screens/Today';
import { Announcements } from './ui/screens/Announcements';
import { Capstone } from './ui/screens/Capstone';
import { Exam, ExamHub } from './ui/screens/Exam';
import { Email } from './ui/screens/Email';
import { Journey } from './ui/screens/Journey';
import { Scene } from './ui/screens/Scene';
import { Gate } from './ui/screens/Gate';
import { KanjiDetail, KanjiList, KanjiPractise } from './ui/screens/Kanji';
import { Journal } from './ui/screens/Journal';
import { ListeningLab, Mock } from './ui/screens/Practice';
import { Jlpt } from './ui/screens/Jlpt';
import { GrammarLibrary } from './ui/screens/Grammar';
import { ReviewHub, ReviewSession } from './ui/screens/Review';
import { ProgressTab } from './ui/screens/ProgressTab';
import { KanaHub, KanaLearn, MoraTrainer } from './ui/screens/Kana';
import { About, More, Settings } from './ui/screens/More';
import { Backup } from './ui/screens/Backup';
import type { Script } from './kana/data';

function NotFound({ path }: { path: string }) {
  return (
    <main id="main" tabIndex={-1} class="page">
      <h1>Page not found</h1>
      <p>
        There is no page at <code>{path}</code>.
      </p>
      <a href="#/">Back to today</a>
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

const isScript = (s: string | undefined): s is Script => s === 'hiragana' || s === 'katakana';

function Screen() {
  const { path, segments: s } = route.value;
  const [a, b, c] = s;
  if (path === '/') return <Today />;
  if (path === '/onboarding') return <Onboarding />;
  if (a === 'journey') return <Journey />;
  if (a === 'scene' && b) return <Scene key={b} id={b} />;
  if (a === 'gate' && b) return <Gate key={b} gateId={b} />;
  if (a === 'review') return b === 'session' ? <ReviewSession /> : <ReviewHub />;
  if (a === 'kana') {
    if (b === 'moras') return <MoraTrainer />;
    if (isScript(b) && c) return <KanaLearn script={b} rowId={c} />;
    return <KanaHub {...(isScript(b) ? { script: b } : {})} />;
  }
  if (a === 'progress') return b === 'jlpt' ? <Jlpt /> : <ProgressTab />;
  if (a === 'kanji') {
    if (b === 'practise') return <KanjiPractise />;
    return b ? <KanjiDetail ch={decodeURIComponent(b)} /> : <KanjiList />;
  }
  if (a === 'work' && b === 'email') return <Email />;
  if (a === 'capstone') return <Capstone />;
  if (a === 'lab' && b === 'announcements') return <Announcements />;
  if (a === 'lab') return <ListeningLab />;
  if (a === 'mock') return <Mock />;
  if (a === 'exam') return b ? <Exam key={b} level={b} /> : <ExamHub />;
  if (a === 'grammar') return <GrammarLibrary {...(b ? { id: b } : {})} />;
  if (a === 'more') {
    if (b === 'settings') return <Settings />;
    if (b === 'backup') return <Backup />;
    if (b === 'journal') return <Journal />;
    if (b === 'about') return <About />;
    return <More />;
  }
  return <NotFound path={path} />;
}

export function App() {
  const { path, segments } = route.value;
  const skip = (
    <a class="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
      Skip to content
    </a>
  );
  if (dbError.value)
    return (
      <>
        {skip}
        <main id="main" tabIndex={-1} class="page">
          <h1>Storage unavailable</h1>
          <p>
            Nihon Journey keeps your progress in this browser’s storage, which could not be opened: {dbError.value}.
            Private browsing modes often block it. Try a normal window.
          </p>
        </main>
      </>
    );
  if (!ready.value)
    return (
      <>
        {skip}
        <main id="main" tabIndex={-1} class="page">
          <p class="muted">Loading…</p>
        </main>
      </>
    );
  // First run: everything leads to onboarding until it is finished.
  if (onboarded.value === false && path !== '/onboarding') {
    location.replace('#/onboarding');
    return null;
  }
  const hideTabs = path === '/onboarding' || segments[0] === 'scene' || segments[0] === 'gate';
  return (
    <>
      {skip}
      <Screen />
      {!hideTabs && <TabBar />}
      <Toast />
      <UpdatePrompt />
    </>
  );
}
