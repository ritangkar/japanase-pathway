import { signal } from '@preact/signals';

/** Device speech synthesis. Feature-detected; voices can arrive after load, so we listen and retry. */
export type VoiceStatus = 'loading' | 'ok' | 'none' | 'unsupported';
export const voiceStatus = signal<VoiceStatus>('loading');
export const jaVoices = signal<{ name: string; lang: string }[]>([]);

const supported = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let voices: SpeechSynthesisVoice[] = [];

/** Android Chrome reports "ja_JP" (underscore); others "ja-JP". */
export const isJapaneseVoice = (lang: string) => /^ja[-_]JP$/i.test(lang);

function refresh(final = false) {
  if (!supported()) return void (voiceStatus.value = 'unsupported');
  voices = speechSynthesis.getVoices().filter((v) => isJapaneseVoice(v.lang));
  jaVoices.value = voices.map((v) => ({ name: v.name, lang: v.lang }));
  voiceStatus.value = voices.length ? 'ok' : final ? 'none' : 'loading';
}

/** Call once at startup. Retries because getVoices() is often empty at first (and incomplete on some iOS versions). */
export function initVoices(): void {
  if (!supported()) return void (voiceStatus.value = 'unsupported');
  refresh();
  speechSynthesis.addEventListener?.('voiceschanged', () => refresh());
  for (const ms of [300, 1000, 2500, 5000]) setTimeout(() => refresh(ms === 5000), ms);
}

export function recheckVoices(): void {
  refresh(true);
}

export function cancelSpeech(): void {
  if (supported()) speechSynthesis.cancel();
}

/** Speaks Japanese text. Must be called from a user gesture. Resolves when finished; rejects if no voice or on error. */
export function speak(text: string, rate: 1 | 0.7 = 1): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!supported()) return reject(new Error('Speech synthesis is not available on this device'));
    if (voices.length === 0) refresh(true);
    const voice = voices[0];
    if (!voice) return reject(new Error('No Japanese voice is installed'));
    cancelSpeech();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = (e) => reject(new Error(`Speech failed: ${e.error}`));
    speechSynthesis.speak(u);
  });
}
