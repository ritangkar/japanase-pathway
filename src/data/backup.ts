import type { Db } from './db';
import { migrateData, type DataSnapshot, type Migration, MIGRATIONS } from './migrations';
import { BACKUP_STORES, SCHEMA_VERSION, STORE_DEFS, type StoreName } from './schema';
import { getMeta, setMeta } from './repositories';

export const BACKUP_FORMAT = 'nihon-journey-backup';
export const BACKUP_FORMAT_VERSION = 1;
export const SNAPSHOT_KEY = 'preImportSnapshot';
export const SNAPSHOT_TTL_MS = 7 * 24 * 3600 * 1000;
export const BACKUP_REMINDER_MS = 7 * 24 * 3600 * 1000;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  formatVersion: number;
  schemaVersion: number;
  appVersion: string;
  createdAt: string;
  installId: string;
  contentVersions: Record<string, string>;
  includes: { recordings: false };
  data: DataSnapshot;
  checksum: string;
}

export class BackupError extends Error {
  constructor(
    public readonly code:
      | 'not-json'
      | 'wrong-format'
      | 'unsupported-format-version'
      | 'newer-schema'
      | 'bad-checksum'
      | 'bad-data'
      | 'no-confirmation',
    message: string,
  ) {
    super(message);
  }
}

/** JSON with object keys sorted recursively; arrays keep order. Deterministic for equal data. */
export function canonicalJson(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map((x) => canonicalJson(x === undefined ? null : x)).join(',')}]`;
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(',')}}`;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const checksumOf = async (data: DataSnapshot) => `sha256:${await sha256Hex(canonicalJson(data))}`;

export interface ExportOptions {
  appVersion: string;
  now?: () => number;
  contentVersions?: Record<string, string>;
}

async function readAll(db: Db): Promise<DataSnapshot> {
  // One read transaction over every backed-up store: a consistent view.
  const tx = db.transaction([...BACKUP_STORES], 'readonly');
  const data: DataSnapshot = {};
  await Promise.all(
    BACKUP_STORES.map(async (s) => {
      data[s] = await tx.objectStore(s).getAll();
    }),
  );
  await tx.done;
  return data;
}

export async function buildBackup(db: Db, opts: ExportOptions): Promise<BackupFile> {
  const now = opts.now ?? Date.now;
  const data = await readAll(db);
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: SCHEMA_VERSION,
    appVersion: opts.appVersion,
    createdAt: new Date(now()).toISOString(),
    installId: (await getMeta<string>(db, 'installId')) ?? '',
    contentVersions: opts.contentVersions ?? {},
    includes: { recordings: false },
    data,
    checksum: await checksumOf(data),
  };
}

/** Builds the backup, records `lastBackupAt`, and returns the file text and name. */
export async function exportBackup(db: Db, opts: ExportOptions) {
  const now = opts.now ?? Date.now;
  const file = await buildBackup(db, opts);
  await setMeta(db, 'lastBackupAt', now());
  const d = new Date(now());
  const p = (n: number) => String(n).padStart(2, '0');
  const name = `nihon-journey-backup-${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}.json`;
  return { name, text: JSON.stringify(file), file };
}

export interface ParsedBackup {
  file: BackupFile;
  /** Data migrated in memory to the current schema; this is what gets written. */
  data: DataSnapshot;
}

/** Validates format, version and checksum, then migrates the data in memory. Never touches the database. */
export async function parseBackup(
  text: string,
  migrations: Migration[] = MIGRATIONS,
  target = SCHEMA_VERSION,
): Promise<ParsedBackup> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError('not-json', 'This file is not valid JSON.');
  }
  const f = raw as Partial<BackupFile> | null;
  if (!f || typeof f !== 'object' || f.format !== BACKUP_FORMAT) {
    throw new BackupError('wrong-format', 'This is not a Nihon Journey backup file.');
  }
  if (f.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new BackupError(
      'unsupported-format-version',
      `Backup format version ${String(f.formatVersion)} is not supported.`,
    );
  }
  if (!Number.isInteger(f.schemaVersion) || (f.schemaVersion as number) < 1) {
    throw new BackupError('bad-data', 'Backup has no valid schema version.');
  }
  if ((f.schemaVersion as number) > target) {
    throw new BackupError('newer-schema', 'This backup was made by a newer version of the app. Update the app first.');
  }
  if (!f.data || typeof f.data !== 'object') throw new BackupError('bad-data', 'Backup has no data.');
  if ((await checksumOf(f.data)) !== f.checksum) {
    throw new BackupError('bad-checksum', 'Checksum mismatch: the file is damaged or was edited.');
  }
  const data = migrateData(f.data, f.schemaVersion as number, target, migrations);
  validateData(data);
  return { file: f as BackupFile, data };
}

function validateData(data: DataSnapshot): void {
  for (const s of BACKUP_STORES) {
    const rows = data[s];
    if (!Array.isArray(rows)) throw new BackupError('bad-data', `Backup is missing "${s}".`);
    const kp = STORE_DEFS[s as StoreName].keyPath;
    const paths = Array.isArray(kp) ? kp : [kp];
    for (const r of rows as Record<string, unknown>[]) {
      if (!r || typeof r !== 'object' || paths.some((p) => r[p] === undefined || r[p] === null)) {
        throw new BackupError('bad-data', `A record in "${s}" has no key.`);
      }
    }
  }
}

export interface DiffSummary {
  stores: Record<string, { current: number; incoming: number }>;
  newestReview: { current: number | null; incoming: number | null };
  goalDates: { current: unknown; incoming: unknown };
  backupCreatedAt: string;
  identical: boolean;
}

export async function diffSummary(db: Db, parsed: ParsedBackup): Promise<DiffSummary> {
  const current = await readAll(db);
  const stores: DiffSummary['stores'] = {};
  for (const s of BACKUP_STORES) {
    stores[s] = { current: (current[s] as unknown[]).length, incoming: (parsed.data[s] as unknown[]).length };
  }
  const newest = (d: DataSnapshot) =>
    (d['reviews'] as { ts: number }[]).reduce<number | null>((m, r) => (m === null || r.ts > m ? r.ts : m), null);
  const goal = (d: DataSnapshot) => (d['profile'] as { goalDates?: unknown }[])[0]?.goalDates ?? null;
  return {
    stores,
    newestReview: { current: newest(current), incoming: newest(parsed.data) },
    goalDates: { current: goal(current), incoming: goal(parsed.data) },
    backupCreatedAt: parsed.file.createdAt,
    identical: (await checksumOf(current)) === (await checksumOf(parsed.data)),
  };
}

export interface ImportOptions {
  confirmed: boolean;
  now?: () => number;
  /** Test hook: called after each store is written, inside the transaction. Throwing aborts everything. */
  afterStoreWrite?: (store: StoreName) => void;
}

/**
 * Replaces learner data with the backup in ONE transaction that also saves the previous state as a
 * pre-import snapshot in `meta` (kept 7 days). If anything fails the transaction aborts and nothing changes.
 */
export async function importBackup(db: Db, parsed: ParsedBackup, opts: ImportOptions): Promise<void> {
  if (!opts.confirmed) throw new BackupError('no-confirmation', 'Import needs explicit confirmation.');
  const now = (opts.now ?? Date.now)();
  const tx = db.transaction([...BACKUP_STORES, 'meta'], 'readwrite');
  try {
    const previous: DataSnapshot = {};
    for (const s of BACKUP_STORES) previous[s] = await tx.objectStore(s).getAll();
    await tx.objectStore('meta').put({
      key: SNAPSHOT_KEY,
      value: { createdAt: now, expiresAt: now + SNAPSHOT_TTL_MS, data: previous },
    });
    for (const s of BACKUP_STORES) {
      const store = tx.objectStore(s);
      await store.clear();
      for (const row of parsed.data[s] as unknown[]) await store.put(row);
      opts.afterStoreWrite?.(s);
    }
    await tx.done;
  } catch (e) {
    try {
      tx.abort();
    } catch {
      /* already aborted */
    }
    await tx.done.catch(() => undefined);
    throw e;
  }
}

/** Removes the pre-import snapshot once its 7 days are over. Returns true if removed. */
export async function purgeExpiredSnapshot(db: Db, now = Date.now()): Promise<boolean> {
  const snap = await getMeta<{ expiresAt: number }>(db, SNAPSHOT_KEY);
  if (snap && snap.expiresAt <= now) {
    await db.delete('meta', SNAPSHOT_KEY);
    return true;
  }
  return false;
}

export async function getPreImportSnapshot(db: Db) {
  return getMeta<{ createdAt: number; expiresAt: number; data: DataSnapshot }>(db, SNAPSHOT_KEY);
}

/** Restores the pre-import snapshot (undo of the last import). */
export async function restoreSnapshot(db: Db, now = Date.now()): Promise<void> {
  const snap = await getPreImportSnapshot(db);
  if (!snap || snap.expiresAt <= now) throw new BackupError('bad-data', 'No pre-import snapshot is available.');
  const parsed = { file: { createdAt: new Date(snap.createdAt).toISOString() } as BackupFile, data: snap.data };
  await importBackup(db, parsed, { confirmed: true, now: () => now });
}

/** True when a backup reminder should show: 7 days since the last backup (or since install if never), or a chapter gate was passed after it. */
export function backupReminderDue(
  m: { lastBackupAt?: number; installedAt?: number; lastGateAt?: number },
  now: number,
): boolean {
  const last = m.lastBackupAt ?? 0;
  if (m.lastGateAt !== undefined && m.lastGateAt > last) return true;
  const since = m.lastBackupAt ?? m.installedAt;
  return since !== undefined && now - since >= BACKUP_REMINDER_MS;
}
