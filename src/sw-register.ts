import { signal } from '@preact/signals';
import { registerSW } from 'virtual:pwa-register';

export const needRefresh = signal(false);
export const offlineReady = signal(false);
let updateSW: ((reload?: boolean) => Promise<void>) | undefined;

export function initServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  updateSW = registerSW({
    onNeedRefresh: () => (needRefresh.value = true),
    onOfflineReady: () => (offlineReady.value = true),
  });
}

/** Applies a waiting update and reloads. Only call from an explicit user action. */
export async function applyUpdate(): Promise<void> {
  await updateSW?.(true);
}
