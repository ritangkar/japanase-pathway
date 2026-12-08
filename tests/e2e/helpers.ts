import { expect, type Page } from '@playwright/test';

export const BASE = '/japanase-pathway/';

/** Walks the real first-run flow and lands on the Today screen. */
export async function onboard(page: Page): Promise<void> {
  await page.goto(BASE);
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // time
  await page.getByRole('button', { name: 'Continue' }).click(); // goals
  await page.getByRole('button', { name: 'Continue' }).click(); // sound
  await page.getByRole('button', { name: 'Continue' }).click(); // data
  await page.getByRole('button', { name: 'Finish setup' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
}
