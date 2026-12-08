import { render } from 'preact';
import { App } from './app';
import { initServiceWorker } from './sw-register';
import { loadApp } from './state/app';
import { initPlatform } from './state/platform';
import { startActivityTracking } from './state/activity';
import { refreshAll } from './state/progress';
import { refreshIndex } from './content/store';
import { initVoices } from './audio/tts';
import './ui/theme.css';

initServiceWorker();
initPlatform();
initVoices();
render(<App />, document.getElementById('app')!);
void loadApp().then(() => {
  startActivityTracking();
  // Progress depends on the installed lessons, so it is recomputed once they have loaded.
  void refreshIndex().then(() => refreshAll());
});
