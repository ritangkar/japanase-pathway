import { test, expect } from '@playwright/test';

const BASE = '/japanase-pathway/';

test('shell loads under the Pages base path with a valid manifest', async ({ page, request }) => {
  await page.goto(BASE);
  await expect(page.getByRole('heading', { name: 'Nihon Journey' })).toBeVisible();
  const res = await request.get(`${BASE}manifest.webmanifest`);
  const m = await res.json();
  expect(m.start_url).toBe(BASE);
  expect(m.scope).toBe(BASE);
  expect(m.display).toBe('standalone');
  for (const icon of m.icons) expect((await request.get(BASE + icon.src)).ok()).toBe(true);
});

test('hash routing works under the base path', async ({ page }) => {
  await page.goto(`${BASE}#/nowhere`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('after install the app reloads and runs offline', async ({ page, context }) => {
  await page.goto(BASE);
  await expect(page.getByText('Ready: the app opens without a connection.')).toBeVisible({ timeout: 15000 });
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/japanase-pathway\/$/);
  // Reload once so the page is controlled by the service worker, then go offline.
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Nihon Journey' })).toBeVisible();
  await page.goto(`${BASE}#/nowhere`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
