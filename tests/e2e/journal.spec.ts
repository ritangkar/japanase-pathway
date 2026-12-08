import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE, onboard } from './helpers';

// a 2x2 red PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGP4z8AARAwQCgAf7gP9i18U1AAAAABJRU5ErkJggg==',
  'base64',
);

test('a photo memory is saved with its description, survives a reload and can be deleted', async ({ page }) => {
  await onboard(page);
  await page.goto(`${BASE}#/more/journal`);
  await page.getByLabel('Choose a photo').setInputFiles({ name: 'sign.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.getByAltText('Preview of the chosen photo')).toBeVisible();
  await page.getByLabel(/What it shows/).fill('Exit sign at Narita');
  await page.getByRole('button', { name: 'Save memory' }).click();
  await expect(page.getByAltText('Exit sign at Narita')).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
  ).toEqual([]);
  await page.reload();
  await expect(page.getByAltText('Exit sign at Narita')).toBeVisible();
  await page.getByRole('button', { name: 'Delete' }).first().click();
  await expect(page.getByAltText('Exit sign at Narita')).toHaveCount(0);
});
