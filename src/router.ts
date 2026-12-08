import { signal } from '@preact/signals';

/** Hash router: "#/journey/D202" -> { path: "/journey/D202", segments: ["journey","D202"] }. */
export interface Route {
  path: string;
  segments: string[];
}

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '');
  const path = raw === '' ? '/' : raw.startsWith('/') ? raw : `/${raw}`;
  const clean = path.split('?')[0] ?? '/';
  return { path: clean, segments: clean.split('/').filter(Boolean) };
}

export const route = signal<Route>(parseHash(typeof location === 'undefined' ? '' : location.hash));

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    route.value = parseHash(location.hash);
  });
}

export function navigate(path: string): void {
  location.hash = path;
}
