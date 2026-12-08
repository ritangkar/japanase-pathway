import { signal } from '@preact/signals';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export const installEvent = signal<InstallPromptEvent | null>(null);
export const standalone = signal(false);

export function initPlatform(): void {
  standalone.value =
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent.value = e as InstallPromptEvent;
  });
  addEventListener('appinstalled', () => {
    installEvent.value = null;
    standalone.value = true;
  });
}

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const e = installEvent.value;
  if (!e) return 'unavailable';
  await e.prompt();
  const { outcome } = await e.userChoice;
  installEvent.value = null;
  return outcome;
}

export interface StorageStatus {
  supported: boolean;
  persisted: boolean | null;
  usageMB: number | null;
  quotaMB: number | null;
}
export async function storageStatus(): Promise<StorageStatus> {
  const s = navigator.storage;
  if (!s) return { supported: false, persisted: null, usageMB: null, quotaMB: null };
  const persisted = s.persisted ? await s.persisted() : null;
  const est = s.estimate ? await s.estimate() : undefined;
  return {
    supported: true,
    persisted,
    usageMB: est?.usage != null ? est.usage / 1048576 : null,
    quotaMB: est?.quota != null ? est.quota / 1048576 : null,
  };
}
/** Asks the browser not to evict our data. The answer is shown to the learner as it is; browsers may refuse. */
export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null;
  return navigator.storage.persist();
}
