import { signal } from '@preact/signals';
import { cancelSpeech, speak, voiceStatus } from './tts';

/**
 * Audio resolution order: bundled clip -> device TTS (ja-JP) -> text only with a notice.
 * Only call play functions from user gestures (autoplay is never attempted).
 */
export type Speed = 1 | 0.7;
export const playing = signal(false);
export const audioNotice = signal<string | null>(null);

let current: HTMLAudioElement | null = null;
let loopToken = 0;

export function stopAudio(): void {
  loopToken++;
  current?.pause();
  current = null;
  cancelSpeech();
  playing.value = false;
}

export interface PlayOptions {
  /** Object URL of a bundled clip, if one exists for this text. */
  clipUrl?: string | undefined;
  /** Pre-generated slow clip; used when speed is 0.7 and available (better than time-stretching). */
  slowClipUrl?: string | undefined;
  speed?: Speed;
  loop?: boolean;
}

async function playClip(url: string, rate: number, loop: boolean): Promise<void> {
  const a = new Audio(url);
  a.preservesPitch = true;
  a.playbackRate = rate;
  a.loop = loop;
  current = a;
  await new Promise<void>((resolve, reject) => {
    a.onended = () => resolve();
    a.onerror = () => reject(new Error('Audio clip failed to play'));
    a.play().catch(reject);
  });
}

export async function playText(text: string, o: PlayOptions = {}): Promise<boolean> {
  const speed = o.speed ?? 1;
  const keepLoop = loopToken;
  stopAudio();
  loopToken = keepLoop;
  playing.value = true;
  try {
    const clip = speed === 0.7 && o.slowClipUrl ? o.slowClipUrl : o.clipUrl;
    if (clip) {
      await playClip(clip, speed === 0.7 && !o.slowClipUrl ? 0.7 : 1, !!o.loop);
      audioNotice.value = null;
      return true;
    }
    if (voiceStatus.value === 'unsupported')
      throw new Error('This browser has no speech synthesis, so there is no audio for this item.');
    await speak(text, speed);
    audioNotice.value = null;
    return true;
  } catch (e) {
    audioNotice.value =
      voiceStatus.value === 'none' || voiceStatus.value === 'unsupported'
        ? 'No Japanese voice found on this device. Install one in your system settings (see Settings → Audio); the text is shown instead.'
        : (e as Error).message;
    return false;
  } finally {
    playing.value = false;
  }
}

/** Plays `text` repeatedly (TTS has no native loop) until stopAudio() is called or `times` is reached. */
export async function loopText(text: string, o: PlayOptions = {}, times = 20): Promise<void> {
  const token = ++loopToken;
  for (let i = 0; i < times && token === loopToken; i++) {
    if (!(await playText(text, o))) break;
    await new Promise((r) => setTimeout(r, 400));
  }
}
