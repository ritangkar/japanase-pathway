import type { Db } from './db';
import { getMeta } from './repositories';
import type { ItemStateRecord, MasteryRecord, ReviewRecord } from './schema';

/**
 * Applies a content ID remap (old id -> new id) to learner data in ONE transaction so SRS state survives a pack
 * upgrade that renamed an item. Chains are followed (a->b, b->c gives a->c). If the target already has state, the
 * state with more reps is kept. Idempotent, and records the applied entries in meta so it is cheap to re-run.
 */
export function resolveRemap(remap: Record<string, string>, id: string): string {
  const seen = new Set<string>();
  let cur = id;
  while (remap[cur] !== undefined && !seen.has(cur)) {
    seen.add(cur);
    cur = remap[cur] as string;
  }
  return cur;
}

export async function applyRemap(db: Db, remap: Record<string, string>): Promise<number> {
  const applied = (await getMeta<Record<string, string>>(db, 'appliedRemap')) ?? {};
  const todo = Object.keys(remap).filter((k) => applied[k] !== remap[k]);
  if (todo.length === 0) return 0;
  const tx = db.transaction(['items', 'reviews', 'mastery', 'meta'], 'readwrite');
  let moved = 0;
  for (const old of todo) {
    const neu = resolveRemap(remap, old);
    if (neu === old) continue;
    const items = (await tx.objectStore('items').index('itemId').getAll(old)) as ItemStateRecord[];
    for (const it of items) {
      const existing = (await tx.objectStore('items').get([neu, it.skill])) as ItemStateRecord | undefined;
      await tx.objectStore('items').delete([it.itemId, it.skill]);
      if (!existing || it.reps > existing.reps) await tx.objectStore('items').put({ ...it, itemId: neu });
      moved++;
    }
    for (const r of (await tx.objectStore('reviews').index('itemId').getAll(old)) as ReviewRecord[]) {
      await tx.objectStore('reviews').put({ ...r, itemId: neu });
    }
    const m = (await tx.objectStore('mastery').get(`item:${old}`)) as MasteryRecord | undefined;
    if (m) {
      await tx.objectStore('mastery').delete(m.id);
      const ex = (await tx.objectStore('mastery').get(`item:${neu}`)) as MasteryRecord | undefined;
      if (!ex || m.score > ex.score) await tx.objectStore('mastery').put({ ...m, id: `item:${neu}` });
    }
  }
  await tx.objectStore('meta').put({ key: 'appliedRemap', value: { ...applied, ...remap } });
  await tx.done;
  return moved;
}
