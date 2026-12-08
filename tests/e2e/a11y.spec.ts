import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('shell has no axe WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto('/japanase-pathway/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});
