import { render } from 'preact';
import { App } from './app';
import { initServiceWorker } from './sw-register';
import { getDb } from './data';
import './ui/theme.css';

initServiceWorker();
void getDb().catch((e) => console.error('Database unavailable', e));
render(<App />, document.getElementById('app')!);
