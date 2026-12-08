/** MediaRecorder wrapper with format detection. Recordings stay on the device. */
const CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

export function recordingSupported(): boolean {
  return typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;
}
export function pickMime(): string | undefined {
  return CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m));
}

export interface Recording {
  stop(): Promise<{ blob: Blob; mime: string }>;
}
export async function startRecording(): Promise<Recording> {
  if (!recordingSupported()) throw new Error('Recording is not supported on this device');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = pickMime();
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start();
  return {
    stop: () =>
      new Promise((resolve) => {
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve({ blob: new Blob(chunks, { type: rec.mimeType }), mime: rec.mimeType });
        };
        rec.stop();
      }),
  };
}

type SR = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};
const SRImpl = (): SR | undefined =>
  typeof window === 'undefined'
    ? undefined
    : ((window as unknown as { SpeechRecognition?: SR; webkitSpeechRecognition?: SR }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: SR }).webkitSpeechRecognition);

/** Optional transcription check. It says what the browser heard, nothing about pronunciation quality. */
export const transcriptionSupported = () => !!SRImpl();
export function transcribeOnce(): Promise<string> {
  const Impl = SRImpl();
  if (!Impl) return Promise.reject(new Error('Speech recognition is not available in this browser'));
  return new Promise((resolve, reject) => {
    const r = new Impl();
    r.lang = 'ja-JP';
    r.interimResults = false;
    r.maxAlternatives = 1;
    let got = '';
    r.onresult = (e) => (got = e.results[0]?.[0]?.transcript ?? '');
    r.onerror = (e) => reject(new Error(`Speech recognition error: ${e.error}`));
    r.onend = () => resolve(got);
    r.start();
  });
}
