import { test, expect } from '@playwright/test';

test('database opens in a real browser with all stores and an install id', async ({ page }) => {
  await page.goto('/japanase-pathway/');
  const info = await page.evaluate(async () => {
    for (let i = 0; i < 50; i++) {
      const dbs = await indexedDB.databases();
      if (dbs.some((d) => d.name === 'nihon-journey')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    return new Promise<{ stores: string[]; version: number; installId: unknown }>((resolve, reject) => {
      const req = indexedDB.open('nihon-journey');
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const db = req.result;
        const get = db.transaction('meta').objectStore('meta').get('installId');
        get.onsuccess = () =>
          resolve({ stores: [...db.objectStoreNames], version: db.version, installId: get.result?.value });
      };
    });
  });
  expect(info.version).toBe(1);
  expect(info.stores).toHaveLength(13);
  expect(typeof info.installId).toBe('string');
});
