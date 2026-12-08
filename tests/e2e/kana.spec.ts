import { test, expect } from '@playwright/test';
import { BASE, onboard } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

test('S0: learn the あ row, finish the quiz, and see answers persist after reload', async ({ page }) => {
  await onboard(page);
  await page.goto(`${BASE}#/kana/hiragana/a`);
  await expect(page.getByRole('heading', { name: 'あ row' })).toBeVisible();
  await page.getByRole('button', { name: 'I know these: skip to the quiz' }).click();
  await expect(page.getByText(/Question 1 of/)).toBeVisible();
  await page.screenshot({ path: 'test-results/kana-quiz-390.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  // Answer every question (right or wrong: the point is that each answer is recorded and the flow completes).
  for (let n = 0; n < 60; n++) {
    await page.locator('button.choice:not([disabled]), #ans, h2:has-text("Done")').first().waitFor();
    if (await page.getByRole('heading', { name: 'Done' }).isVisible()) break;
    const choice = page.locator('button.choice:not([disabled])').first();
    if ((await choice.count()) > 0) await choice.click();
    else {
      await page.getByLabel('Your answer').fill('a');
      await page.getByRole('button', { name: 'Check' }).click();
    }
    await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Done' })).toBeVisible();
  await page.reload();
  const reviews = await page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const req = indexedDB.open('nihon-journey');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const c = req.result.transaction('reviews').objectStore('reviews').count();
          c.onsuccess = () => resolve(c.result);
        };
      }),
  );
  expect(reviews).toBeGreaterThanOrEqual(5);
});

test('Journey, Progress and Review state what exists and what does not', async ({ page }) => {
  await onboard(page);
  await page.goto(`${BASE}#/journey`);
  await expect(page.getByText('0 of 66 destinations mastered')).toBeVisible();
  await page.getByRole('button', { name: /Immigration/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Master “Arrival hall and signs” first.')).toBeVisible();
  await page.keyboard.press('Escape');
  // A destination with no authored content says so instead of offering a fake start button.
  await page.getByRole('button', { name: /Hotel check-in/ }).click();
  await expect(page.getByText('Pass the Landing in Japan gate first.')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto(`${BASE}#/progress`);
  await expect(page.getByText('16 have lesson content')).toBeVisible();
  await page.goto(`${BASE}#/review`);
  await expect(page.getByText('0 due now')).toBeVisible();
});
