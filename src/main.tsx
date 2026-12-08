import { render } from 'preact';
import { App } from './app';
import { initServiceWorker } from './sw-register';
import './ui/theme.css';

initServiceWorker();
render(<App />, document.getElementById('app')!);
