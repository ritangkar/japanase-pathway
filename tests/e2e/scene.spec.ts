import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { BASE, onboard } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

const pack = JSON.parse(readFileSync('content/packs/ch01/pack.json', 'utf8'));
const key = (opts: string[]) => [...opts].sort().join('|');
const answers = new Map<string, string>();
const d101 = pack.scenes.find((s: { id: string }) => s.id === 'sc:D101');
for (const e of pack.exercises)
  if (e.options && d101.practise.includes(e.id)) answers.set(key(e.options), e.options[e.answer[0]]);
const dlg = d101.dialogues[0].turns;
const rightChoices: string[] = dlg.flatMap((t: { choices?: { correct: boolean; ja: string }[] }) =>
  (t.choices ?? []).filter((c) => c.correct).map((c) => c.ja),
);

test('download Chapter 1, play scene D101 end to end, and use it offline', async ({ page, context }) => {
  await onboard(page);
  await page.goto(`${BASE}#/journey`);
  await page.getByRole('button', { name: /Arrival hall and signs/ }).click();
  await page.getByRole('button', { name: 'Download chapter' }).click();
  await page.getByRole('link', { name: 'Start scene' }).click();

  const axe = async () =>
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);
  await axe();
  // Explore, Observe, Listen, Understand
  for (const stage of ['Explore', 'Observe', 'Listen', 'Understand']) {
    await expect(page.getByRole('heading', { name: stage, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();
  }

  // Dialogue: pick every correct reply
  await expect(page.getByRole('heading', { name: 'Talk' })).toBeVisible();
  await axe();
  // A wrong reply shows its consequence and returns to the same turn (the retry path).
  await page.getByRole('button', { name: 'お手洗いはどこ？', exact: true }).click();
  await expect(page.getByText('Blunt, casual speech to a stranger')).toBeVisible();
  await page.getByRole('button', { name: 'Try again from here' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // the staff member asks again
  await expect(page.getByRole('button', { name: 'お手洗いはどこ？', exact: true })).toBeVisible();
  for (let n = 0; n < 12; n++) {
    if (await page.getByRole('heading', { name: 'Practise' }).isVisible()) break;
    const reply = page.locator('button.choice');
    if ((await reply.count()) > 0) {
      for (const ja of rightChoices) {
        const b = page.getByRole('button', { name: ja, exact: true });
        if ((await b.count()) > 0) {
          await b.click();
          break;
        }
      }
      await page.getByRole('button', { name: 'Continue' }).click();
    } else {
      await page.getByRole('button', { name: /^(Continue|Finish conversation)$/ }).click();
    }
  }

  // Practise: answer every question correctly by matching its option set to the authored answer
  await expect(page.getByRole('heading', { name: 'Practise' })).toBeVisible();
  await axe();
  for (let n = 0; n < 80; n++) {
    await page.locator('button.choice:not([disabled]), h2:has-text("Done")').first().waitFor();
    if (await page.getByRole('heading', { name: 'Done' }).isVisible()) break;
    const labels = (await page.locator('button.choice').allTextContents()).map((t) => t.trim());
    const right = answers.get(key(labels));
    expect(right, `no authored answer for options ${labels.join(', ')}`).toBeTruthy();
    await page.getByRole('button', { name: right!, exact: true }).click();
    await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Done' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click(); // to Retain
  await page.getByRole('button', { name: 'Continue' }).click(); // to finish
  await page.getByRole('button', { name: 'Save result' }).click();
  await expect(page.getByText('Scene recorded.')).toBeVisible();

  // Mastery is not granted by one session: the next destination stays locked.
  await page.goto(`${BASE}#/journey`);
  await page.getByRole('button', { name: /Immigration/ }).click();
  await expect(page.getByText('Master “Arrival hall and signs” first.')).toBeVisible();
  await page.keyboard.press('Escape');

  // Reviews now exist for the answered items.
  await page.goto(`${BASE}#/review`);
  await expect(page.getByRole('heading', { name: /due now/ })).toBeVisible();

  // The grammar library lists what the downloaded chapter taught.
  await page.goto(`${BASE}#/grammar`);
  await expect(page.getByText('G5-01').first()).toBeVisible();
  await page.getByRole('link', { name: /X は Y です/ }).click();
  await expect(page.getByText('ここは出口です。')).toBeVisible();

  // Kanji: list, detail with stroke order image, and a practice round.
  await page.goto(`${BASE}#/kanji`);
  await page.getByRole('link', { name: /^日, / }).click();
  await expect(page.getByRole('heading', { name: 'Stroke order' })).toBeVisible();
  await expect(page.getByAltText(/Stroke order of 日/)).toBeVisible();
  await page.goto(`${BASE}#/kanji/practise`);
  await expect(page.getByText(/Question 1 of/)).toBeVisible();

  // Practice mock runs from the downloaded chapter and reports sections without saving reviews.
  await page.goto(`${BASE}#/mock`);
  await expect(page.getByText(/Question 1 of/)).toBeVisible();
  // Journey log shows achievements, with the first scene earned.
  await page.goto(`${BASE}#/more/journal`);
  await expect(page.getByText('First steps')).toBeVisible();
  await expect(page.getByText(/earned/).first()).toBeVisible();

  // The chapter works offline once downloaded.
  await page.goto(`${BASE}#/more/about`);
  await expect(page.getByTestId('offline-status')).toContainText('ready', { timeout: 15000 });
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.goto(`${BASE}#/scene/D101`);
  await expect(page.getByRole('heading', { name: 'Explore', exact: true })).toBeVisible();
});
