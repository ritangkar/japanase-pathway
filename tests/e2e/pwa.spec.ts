import { test, expect } from '@playwright/test';
import { BASE, onboard } from './helpers';

test('first run shows onboarding, then Today, under the Pages base path with a valid manifest', async ({
  page,
  request,
}) => {
  await page.goto(BASE);
  await expect(page.getByRole('heading', { name: 'Nihon Journey' })).toBeVisible();
  await onboard(page);
  await expect(page.getByRole('heading', { name: /Today|Hello/ })).toBeVisible();
  const res = await request.get(`${BASE}manifest.webmanifest`);
  const m = await res.json();
  expect(m.start_url).toBe(BASE);
  expect(m.scope).toBe(BASE);
  expect(m.display).toBe('standalone');
  for (const icon of m.icons) expect((await request.get(BASE + icon.src)).ok()).toBe(true);
});

test('hash routing works under the base path', async ({ page }) => {
  await onboard(page);
  await page.goto(`${BASE}#/nowhere`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('after install the app reloads and runs offline, keeping onboarding state', async ({ page, context }) => {
  await onboard(page);
  await page.goto(`${BASE}#/more/about`);
  await expect(page.getByTestId('offline-status')).toContainText('ready', { timeout: 15000 });
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/japanase-pathway\/$/);
  await page.reload(); // now controlled by the service worker
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
  await page.goto(`${BASE}#/kana`);
  await expect(page.getByRole('heading', { name: 'Kana' })).toBeVisible();
});
