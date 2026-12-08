import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BASE, onboard } from './helpers';

const SCREENS = [
  '',
  '#/journey',
  '#/review',
  '#/kana',
  '#/kana/moras',
  '#/progress',
  '#/progress/jlpt',
  '#/grammar',
  '#/kanji',
  '#/lab',
  '#/mock',
  '#/more/journal',
  '#/more',
  '#/more/settings',
  '#/more/about',
  '#/more/backup',
];

test('onboarding has no axe WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto(BASE);
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});

for (const hash of SCREENS) {
  test(`screen ${hash || '#/'} has no axe violations`, async ({ page }) => {
    await onboard(page);
    await page.goto(`${BASE}${hash}`);
    await expect(page.locator('main')).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
