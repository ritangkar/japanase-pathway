import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { signal } from '@preact/signals';
import { route } from '../router';
import { settings } from '../state/app';
import { playText, audioNotice, playing, stopAudio, loopText, type PlayOptions } from '../audio/player';

export function Button(p: {
  children: ComponentChildren;
  onClick?: () => void;
  href?: string;
  kind?: 'primary' | 'secondary' | 'ghost' | 'danger';
  block?: boolean;
  disabled?: boolean;
  label?: string;
  type?: 'button' | 'submit';
}) {
  const cls = `btn ${p.kind && p.kind !== 'primary' ? p.kind : ''} ${p.block ? 'block' : ''}`;
  if (p.href && !p.disabled)
    return (
      <a class={cls} href={p.href} aria-label={p.label}>
        {p.children}
      </a>
    );
  return (
    <button type={p.type ?? 'button'} class={cls} onClick={p.onClick} disabled={p.disabled} aria-label={p.label}>
      {p.children}
    </button>
  );
}

export const Card = (p: { children: ComponentChildren; flat?: boolean; class?: string }) => (
  <section class={`card ${p.flat ? 'flat' : ''} ${p.class ?? ''}`}>{p.children}</section>
);
export const Chip = (p: { children: ComponentChildren; kind?: 'ok' | 'bad' | 'info' }) => (
  <span class={`chip ${p.kind ?? ''}`}>{p.children}</span>
);
export const Banner = (p: { children: ComponentChildren; kind?: 'warn' | 'ok' }) => (
  <div class={`banner ${p.kind ?? ''}`} role={p.kind === 'warn' ? 'alert' : 'status'}>
    {p.children}
  </div>
);

export function Progress({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      class="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Ring({ value, label }: { value: number; label: string }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <svg class="ring" viewBox="0 0 56 56" role="img" aria-label={`${label}: ${Math.round(pct * 100)}%`}>
      <circle class="bg" cx="28" cy="28" r={r} />
      <circle class="fg" cx="28" cy="28" r={r} stroke-dasharray={`${c * pct} ${c}`} />
    </svg>
  );
}

export function TopBar({ title, back }: { title: string; back?: string }) {
  return (
    <div class="topbar">
      {back && (
        <a class="btn ghost" href={back} aria-label="Back">
          ←
        </a>
      )}
      <h1>{title}</h1>
    </div>
  );
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const TABS = [
  { path: '/', label: 'Today', icon: icon('M3 11l9-8 9 8v10H3z') },
  {
    path: '/journey',
    label: 'Journey',
    icon: icon('M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z M12 12a2 2 0 100-4 2 2 0 000 4z'),
  },
  { path: '/review', label: 'Review', icon: icon('M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h5') },
  { path: '/progress', label: 'Progress', icon: icon('M4 20V10 M10 20V4 M16 20v-7 M22 20H2') },
  { path: '/more', label: 'More', icon: icon('M5 12h.01 M12 12h.01 M19 12h.01') },
];
export function TabBar() {
  const p = route.value.path;
  const active = (t: string) =>
    t === '/' ? p === '/' : p === t || p.startsWith(`${t}/`) || (t === '/review' && p.startsWith('/kana'));
  return (
    <nav class="tabbar" aria-label="Main">
      <ul>
        {TABS.map((t) => (
          <li key={t.path}>
            <a href={`#${t.path}`} aria-current={active(t.path) ? 'page' : undefined}>
              {t.icon}
              <span>{t.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Bottom sheet / dialog built on <dialog> for focus trapping and Escape handling. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  sheet = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ComponentChildren;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      class={sheet ? 'sheet' : ''}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <div class="stack">
          <div class="row between">
            <h2 style={{ margin: 0 }}>{title}</h2>
            <button class="btn ghost" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export const toast = signal<{ text: string; action?: { label: string; run: () => void } } | null>(null);
export function Toast() {
  const t = toast.value;
  if (!t) return null;
  return (
    <div class="toast" role="status">
      <span>{t.text}</span>
      <span class="row">
        {t.action && (
          <button class="btn" onClick={t.action.run}>
            {t.action.label}
          </button>
        )}
        <button class="btn" onClick={() => (toast.value = null)} aria-label="Dismiss">
          ✕
        </button>
      </span>
    </div>
  );
}

const hasKanji = (s: string) => /[一-鿿々]/.test(s);
/** Japanese text with optional furigana. `reading` is the full-text reading; ruby is applied to the whole run. */
export function Ja({
  text,
  reading,
  serif,
  class: cls,
}: {
  text: string;
  reading?: string | undefined;
  serif?: boolean;
  class?: string;
}) {
  const show = settings.value.furigana && reading && hasKanji(text);
  return (
    <span lang="ja" class={`ja ${serif ? 'ja-serif' : ''} ${cls ?? ''}`}>
      {show ? (
        <ruby>
          {text}
          <rt>{reading}</rt>
        </ruby>
      ) : (
        text
      )}
    </span>
  );
}

/** Play / slow / loop controls for one Japanese text. Audio only ever starts from a tap. */
export function AudioControls({
  text,
  opts,
  label = 'Listen',
}: {
  text: string;
  opts?: Omit<PlayOptions, 'speed'>;
  label?: string;
}) {
  const speed = settings.value.audioSpeed;
  return (
    <div class="row" role="group" aria-label={`${label}: audio controls`}>
      <button
        class="btn secondary"
        onClick={() => void playText(text, { ...opts, speed })}
        aria-label={`${label}, ${speed === 1 ? 'normal' : 'slow'} speed`}
      >
        ▶ {label}
      </button>
      <button
        class="btn secondary"
        onClick={() => void playText(text, { ...opts, speed: 0.7 })}
        aria-label="Play slowly"
      >
        🐢 Slow
      </button>
      <button class="btn ghost" onClick={() => void loopText(text, { ...opts, speed })} aria-label="Loop">
        ↻ Loop
      </button>
      {playing.value && (
        <button class="btn ghost" onClick={stopAudio} aria-label="Stop audio">
          ■ Stop
        </button>
      )}
    </div>
  );
}
export function AudioNotice() {
  return audioNotice.value ? <Banner kind="warn">{audioNotice.value}</Banner> : null;
}

export const EmptyState = (p: { title: string; children?: ComponentChildren; action?: JSX.Element }) => (
  <Card>
    <h2>{p.title}</h2>
    <div class="muted">{p.children}</div>
    {p.action}
  </Card>
);

export function Switch({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label class="switch">
      <span>
        {label}
        {hint && (
          <span class="muted small" style={{ display: 'block' }}>
            {hint}
          </span>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
    </label>
  );
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div class="field">
      <span class="label" id={`seg-${label}`}>
        {label}
      </span>
      <div class="seg" role="group" aria-labelledby={`seg-${label}`}>
        {options.map((o) => (
          <button key={String(o.value)} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
