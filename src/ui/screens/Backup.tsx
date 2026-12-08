import { useEffect, useState } from 'preact/hooks';
import { Banner, Button, Card, TopBar } from '../components';
import { db, reloadAfterRestore } from '../../state/app';
import {
  BackupError,
  backupReminderDue,
  diffSummary,
  exportBackup,
  getMeta,
  getPreImportSnapshot,
  importBackup,
  parseBackup,
  restoreSnapshot,
  type DiffSummary,
  type ParsedBackup,
} from '../../data';
import { APP_VERSION } from '../../util/version';
import { standalone } from '../../state/platform';

const fmt = (ms?: number) => (ms ? new Date(ms).toLocaleString() : 'never');
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;

export function Backup() {
  const [last, setLast] = useState<number | undefined>();
  const [snap, setSnap] = useState<{ createdAt: number; expiresAt: number } | undefined>();
  const [msg, setMsg] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null);
  const [pending, setPending] = useState<{ parsed: ParsedBackup; diff: DiffSummary; name: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [size, setSize] = useState<number | null>(null);
  const [reminder, setReminder] = useState(false);

  const refresh = async () => {
    const d = db();
    const l = await getMeta<number>(d, 'lastBackupAt');
    setLast(l);
    setSnap(await getPreImportSnapshot(d));
    setReminder(
      backupReminderDue(
        {
          ...(l !== undefined ? { lastBackupAt: l } : {}),
          installedAt: (await getMeta<number>(d, 'installedAt')) ?? Date.now(),
        },
        Date.now(),
      ),
    );
  };
  useEffect(() => void refresh(), []);

  const doExport = async () => {
    setMsg(null);
    try {
      const { name, text } = await exportBackup(db(), { appVersion: APP_VERSION });
      const blob = new Blob([text], { type: 'application/json' });
      setSize(blob.size);
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Nihon Journey backup' });
        } catch {
          /* user cancelled the share sheet; fall through to download */
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      setMsg({ kind: 'ok', text: `Backup created: ${name}. Keep it somewhere outside this device too.` });
      await refresh();
    } catch (e) {
      setMsg({ kind: 'warn', text: `Export failed: ${(e as Error).message}` });
    }
  };

  const pick = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    setMsg(null);
    setPending(null);
    setConfirm(false);
    if (!f) return;
    try {
      const parsed = await parseBackup(await f.text());
      setPending({ parsed, diff: await diffSummary(db(), parsed), name: f.name });
    } catch (err) {
      setMsg({
        kind: 'warn',
        text: err instanceof BackupError ? err.message : `Could not read the file: ${(err as Error).message}`,
      });
    }
  };

  const doImport = async () => {
    if (!pending) return;
    try {
      await importBackup(db(), pending.parsed, { confirmed: confirm });
      await reloadAfterRestore();
      setPending(null);
      setConfirm(false);
      setMsg({
        kind: 'ok',
        text: 'Backup restored. Your previous data was kept as a snapshot for 7 days; you can undo below.',
      });
      await refresh();
    } catch (err) {
      setMsg({ kind: 'warn', text: `Import failed and nothing was changed: ${(err as Error).message}` });
    }
  };

  const undo = async () => {
    try {
      await restoreSnapshot(db());
      await reloadAfterRestore();
      setMsg({ kind: 'ok', text: 'Previous data restored.' });
      await refresh();
    } catch (err) {
      setMsg({ kind: 'warn', text: (err as Error).message });
    }
  };

  return (
    <main class="page" id="main" tabIndex={-1}>
      <TopBar title="Backup and restore" back="#/more" />
      <div class="stack">
        {reminder && <Banner kind="warn">It has been 7 days or more since your last backup. Export one now.</Banner>}
        {!standalone.value && (
          <Banner kind="warn">
            This app is not installed. On iPhone, Safari can delete site data of websites you do not use for a while.
            Install to the Home Screen and keep backups.
          </Banner>
        )}
        {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
        <Card>
          <h2>Export</h2>
          <p>Saves all your progress as one JSON file with a checksum. Audio recordings are not included.</p>
          <p class="muted small">
            Last backup: {fmt(last)}
            {size ? ` · ${kb(size)}` : ''}
          </p>
          <Button block onClick={() => void doExport()}>
            Export backup
          </Button>
        </Card>
        <Card>
          <h2>Import</h2>
          <p>
            Replaces your current progress with a backup file. You see a summary and must confirm first, and your
            current data is kept as a snapshot for 7 days.
          </p>
          <div class="field">
            <label for="bk-file">Backup file</label>
            <input id="bk-file" type="file" accept="application/json,.json" onChange={(e) => void pick(e)} />
          </div>
          {pending && (
            <div class="stack" style={{ marginTop: '1rem' }}>
              <h3>Summary: {pending.name}</h3>
              <p class="muted small">Made {new Date(pending.diff.backupCreatedAt).toLocaleString()}</p>
              {pending.diff.identical && <Banner>This backup is identical to your current data.</Banner>}
              <table>
                <thead>
                  <tr>
                    <th align="left">Data</th>
                    <th>Now</th>
                    <th>Backup</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(pending.diff.stores).map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td align="center">{v.current}</td>
                      <td align="center">{v.incoming}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                Newest review: now {fmt(pending.diff.newestReview.current ?? undefined)}, backup{' '}
                {fmt(pending.diff.newestReview.incoming ?? undefined)}
              </p>
              <p>Goal dates in backup: {JSON.stringify(pending.diff.goalDates.incoming)}</p>
              <label class="switch">
                <span>I understand this replaces my current progress.</span>
                <input
                  type="checkbox"
                  checked={confirm}
                  onChange={(e) => setConfirm((e.target as HTMLInputElement).checked)}
                />
              </label>
              <Button kind="danger" block disabled={!confirm} onClick={() => void doImport()}>
                Replace my data with this backup
              </Button>
            </div>
          )}
        </Card>
        {snap && snap.expiresAt > Date.now() && (
          <Card>
            <h2>Undo last import</h2>
            <p>
              Data from before the import was saved {fmt(snap.createdAt)} and is kept until {fmt(snap.expiresAt)}.
            </p>
            <Button kind="secondary" block onClick={() => void undo()}>
              Restore previous data
            </Button>
          </Card>
        )}
        <p class="muted small">Automatic saving to a chosen file is not available yet.</p>
      </div>
    </main>
  );
}
