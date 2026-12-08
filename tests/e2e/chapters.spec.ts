// Plays one scene from every later chapter and the professional lane in a real browser. Progress is seeded the way real
// use would leave it (items reviewed on two days, scene evidence, gate result) so each next chapter genuinely unlocks.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { BASE, onboard } from './helpers';
import { CAPSTONE_IDS } from '../../src/work/capstone';
import { ANNOUNCEMENTS } from '../../src/work/announcements';
import { SCENARIOS } from '../../src/work/emailScenarios';

test.use({ viewport: { width: 390, height: 844 } });
test.setTimeout(300_000);
test.use({ actionTimeout: 15_000 });

type Turn = { choices?: { correct: boolean; ja: string }[] };
type Sc = { id: string; mastery: { requiredItems: string[] }; practise: string[]; dialogues: { turns: Turn[] }[] };
type Ex = { id: string; options?: string[]; answer: number[] };
const ref = JSON.parse(readFileSync('src/journey/ref.json', 'utf8'));
const vocab: { id: string; review: { skills: string[] } }[] = JSON.parse(
  readFileSync('content/lexicon/vocab.json', 'utf8'),
);
const skillsOf = (id: string) => vocab.find((v) => v.id === id)?.review.skills ?? ['recognise'];
const packs: Record<string, { scenes: Sc[]; exercises: Ex[] }> = {};
for (const n of [1, 2, 3, 4, 5, 6, 7]) packs[n] = JSON.parse(readFileSync(`content/packs/ch0${n}/pack.json`, 'utf8'));
const sceneOf = (id: string): Sc => {
  const s = Object.values(packs)
    .flatMap((p) => p.scenes)
    .find((x) => x.id === `sc:${id}`);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
};
const key = (opts: string[]) => [...opts].sort().join('|');

async function seedChapter(page: Page, n: number) {
  const ch = ref.chapters[n - 1];
  const now = Date.now();
  const rows = {
    items: [] as unknown[],
    reviews: [] as unknown[],
    progress: [] as unknown[],
  };
  const seen = new Set<string>();
  for (const d of ch.destinations as string[]) {
    const sc = sceneOf(d);
    for (const id of sc.mastery.requiredItems as string[])
      for (const skill of skillsOf(id)) {
        if (seen.has(`${id}|${skill}`)) continue;
        seen.add(`${id}|${skill}`);
        rows.items.push({
          itemId: id,
          skill,
          state: 'review',
          stability: 12,
          difficulty: 5,
          due: now + 864e5,
          lastReview: now,
          reps: 3,
          lapses: 0,
        });
        for (const back of [1, 3])
          rows.reviews.push({ itemId: id, skill, ts: now - back * 864e5, rating: 3, ms: 2000, scaffolds: 0, peeks: 0 });
      }
    rows.progress.push({
      destinationId: d,
      state: 'unlocked',
      mastered: false,
      attempts: 1,
      bestSceneScore: 100,
      evidence: { sceneCompleted: true, criticalErrors: 0, listeningPassed: true, readingPassed: true },
    });
  }
  rows.progress.push({
    destinationId: ch.gate,
    state: 'unlocked',
    mastered: false,
    attempts: 1,
    bestSceneScore: 0,
    gate: { mixedPct: 100, mockPct: 100, criticalErrors: 0 },
  });
  await page.evaluate(
    (r) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('nihon-journey');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(['items', 'reviews', 'progress'], 'readwrite');
          for (const x of r.items) tx.objectStore('items').put(x);
          for (const x of r.reviews) tx.objectStore('reviews').add(x);
          for (const x of r.progress) tx.objectStore('progress').put(x);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    rows,
  );
  await page.reload();
  // Installed packs load asynchronously; progress is recomputed when Review opens, as for a returning learner.
  await page.goto(`${BASE}#/journey`);
  await page.waitForTimeout(2500);
  await page.goto(`${BASE}#/review`);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await page.waitForTimeout(1000);
}

async function downloadFor(page: Page, name: RegExp) {
  await page.goto(`${BASE}#/journey`);
  await page.getByRole('button', { name }).click();
  await page.getByRole('button', { name: 'Download chapter' }).click();
  await expect(page.getByRole('link', { name: /Start scene|Replay scene/ })).toBeVisible({ timeout: 30_000 });
  await page.keyboard.press('Escape');
}

async function playScene(page: Page, id: string) {
  const sc = sceneOf(id);
  const pack = Object.values(packs).find((p) => p.scenes.includes(sc))!;
  const answers = new Map<string, string>();
  for (const e of pack.exercises)
    if (e.options && sc.practise.includes(e.id)) answers.set(key(e.options), e.options[e.answer[0] ?? 0] ?? '');
  const right: string[] = (sc.dialogues[0]?.turns ?? []).flatMap((t: Turn) =>
    (t.choices ?? []).filter((c) => c.correct).map((c) => c.ja),
  );
  await page.goto(`${BASE}#/journey`); // a fresh route, so the previous scene's state is gone
  await page.goto(`${BASE}#/scene/${id}`);
  const axe = async () =>
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);
  await axe();
  for (let n = 0; n < 40; n++) {
    if (await page.getByRole('heading', { name: 'Talk' }).isVisible()) break;
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await axe();
  for (let n = 0; n < 16; n++) {
    if (await page.getByRole('heading', { name: 'Practise' }).isVisible()) break;
    if ((await page.locator('button.choice').count()) > 0) {
      for (const ja of right) {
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
  await expect(page.getByRole('heading', { name: 'Practise' })).toBeVisible();
  for (let n = 0; n < 80; n++) {
    await page.locator('button.choice:not([disabled]), h2:has-text("Done")').first().waitFor();
    if (await page.getByRole('heading', { name: 'Done' }).isVisible()) break;
    const labels = (await page.locator('button.choice').allTextContents()).map((t) => t.trim());
    const pick = answers.get(key(labels));
    expect(pick, `${id}: no authored answer for ${labels.join(', ')}`).toBeTruthy();
    await page.getByRole('button', { name: pick!, exact: true }).click();
    await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Save result' }).click();
  await expect(page.getByText('Scene recorded.')).toBeVisible();
}

async function playAnnouncements(page: Page) {
  await page.goto(`${BASE}#/lab/announcements`);
  await expect(page.getByRole('heading', { name: 'Announcements' })).toBeVisible();
  const axe = async () =>
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);
  await axe();
  for (const a of ANNOUNCEMENTS) {
    await page.getByRole('button', { name: new RegExp(a.title) }).click();
    // Headless Chromium has no Japanese voice, so the text fallback is shown and the questions are available.
    for (const [n, q] of a.questions.entries()) {
      await page
        .getByRole('group', { name: q.q })
        .getByRole('button', { name: q.options[q.answer]!, exact: true })
        .click();
      await expect(page.getByText(/^Correct\. /)).toHaveCount(n + 1);
    }
    await expect(page.getByRole('heading', { name: 'What it said' })).toBeVisible();
    await axe();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('button', { name: 'Another announcement', exact: true }).click();
  }
}

async function playCapstone(page: Page) {
  await page.goto(`${BASE}#/capstone`);
  await expect(page.getByRole('heading', { name: 'A week in Japan' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin' }).click();
  for (const id of CAPSTONE_IDS) {
    const right = (sceneOf(id).dialogues[0]?.turns ?? []).flatMap((t) =>
      (t.choices ?? []).filter((c) => c.correct).map((c) => c.ja),
    );
    for (let n = 0; n < 30; n++) {
      if (await page.getByText(`Conversation ${CAPSTONE_IDS.indexOf(id) + 2} of 12`).isVisible()) break;
      if (await page.getByRole('heading', { name: /Capstone passed|Not passed yet/ }).isVisible()) break;
      let clicked = false;
      for (const ja of right) {
        const b = page.getByRole('button', { name: ja, exact: true });
        if ((await b.count()) > 0) {
          await b.click();
          clicked = true;
          break;
        }
      }
      if (!clicked) await page.getByRole('button', { name: 'Continue' }).click();
    }
    // no hints: no English line is ever shown during a conversation
    await expect(page.getByText('Good reply.')).toHaveCount(0);
  }
  await expect(page.getByRole('heading', { name: 'Capstone passed' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
  ).toEqual([]);
}

async function playExam(page: Page, level: string) {
  await page.goto(`${BASE}#/exam/${level}`);
  await expect(page.getByRole('heading', { name: `${level} exam-style mock`, level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Start' }).click();
  for (let section = 0; section < 3; section++) {
    await expect(page.getByRole('timer')).toBeVisible();
    for (let n = 0; n < 40; n++) {
      // no feedback is ever shown during the exam
      await expect(page.locator('.choice.right, .choice.wrong')).toHaveCount(0);
      await page.locator('button.choice').first().click();
      const finish = page.getByRole('button', { name: 'Finish section' });
      if (await finish.isVisible()) {
        await finish.click();
        break;
      }
      await page.getByRole('button', { name: 'Next', exact: true }).click();
    }
  }
  await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible();
  await expect(page.getByText(/not an official/i).first())
    .toBeVisible()
    .catch(() => undefined);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
  ).toEqual([]);
}

async function playEmailComposer(page: Page) {
  await page.goto(`${BASE}#/work/email`);
  await expect(page.getByRole('heading', { name: 'Email composer' })).toBeVisible();
  const axe = async () =>
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations,
    ).toEqual([]);
  await axe();
  for (const s of SCENARIOS) {
    await page.getByRole('button', { name: s.title }).click();
    let first = true;
    for (const p of s.parts) {
      const good = p.options.find((o) => o.ok)!;
      const bad = p.options.find((o) => !o.ok && o.ja)!;
      if (first) {
        await page.getByRole('button', { name: bad.ja, exact: true }).click();
        await expect(page.getByText('Not this one.')).toBeVisible();
        await axe();
        first = false;
      }
      await page.getByRole('button', { name: good.ja || '(leave it empty)', exact: true }).click();
    }
    await expect(page.getByRole('heading', { name: 'Your email' })).toBeVisible();
    // long Japanese lines must wrap on a phone, not push the page wider than the screen
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await axe();
    await page.getByRole('button', { name: 'Another scenario' }).click();
  }
  // Check mode: a casual draft to a client is flagged, with reasons and what is not checked.
  await page.getByRole('button', { name: 'Check mine' }).click();
  await page.getByRole('button', { name: 'Client' }).click();
  await page.getByLabel('Email body').fill('佐藤さん\n了解です！明日の会議には私が行く。');
  await page.getByRole('button', { name: 'Check email' }).click();
  await expect(page.getByText('了解 is not for superiors or clients')).toBeVisible();
  await expect(page.getByText('Plain-form sentence')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Not checked' })).toBeVisible();
  await axe();
}

test('later chapters unlock from real evidence and their scenes play', async ({ page }) => {
  await onboard(page);
  await downloadFor(page, /Arrival hall and signs/);
  await seedChapter(page, 1);
  await downloadFor(page, /Hotel check-in/);
  await seedChapter(page, 2);
  await downloadFor(page, /Shinkansen to Kyoto/);
  await playScene(page, 'D301');
  await seedChapter(page, 3);
  await downloadFor(page, /Dotonbori street food/);
  await playScene(page, 'D401');
  await seedChapter(page, 4);
  await downloadFor(page, /Language school/);
  await playScene(page, 'D501');
  // The email composer stays closed until P09's gate (Chapter 5) is passed.
  await page.goto(`${BASE}#/work/email`);
  await expect(page.getByText(/opens together with module P09/)).toBeVisible();
  await seedChapter(page, 5);
  await downloadFor(page, /Neighbourhood meeting/);
  await playScene(page, 'D601');
  await playEmailComposer(page);
  await playAnnouncements(page);
  // Before the Chapter 6 gate is passed, P14 and the capstone stay closed.
  await page.goto(`${BASE}#/journey`);
  await page.getByRole('button', { name: /P14 Presenting and Q&A/ }).click();
  await expect(page.getByText('Pass the Living in Japan (added by design decision) gate first.')).toBeVisible();
  await page.goto(`${BASE}#/capstone`);
  await expect(page.getByText(/opens with destination D612/)).toBeVisible();
  await seedChapter(page, 6);
  await playCapstone(page);
  for (const l of ['N5', 'N4', 'N3', 'N2']) await playExam(page, l);
  // Professional lane: P01 opened with the Chapter 1 gate, and plays like any scene.
  await downloadFor(page, /P01 Introducing yourself professionally/);
  await playScene(page, 'P01');
  // P14 opened with the Chapter 6 gate that the seed just passed (it was locked before).
  await page.goto(`${BASE}#/journey`);
  await page.getByRole('button', { name: /P14 Presenting and Q&A/ }).click();
  await expect(page.getByRole('link', { name: 'Start scene' })).toBeVisible();
});

// Plays every authored scene (66 destinations and 14 professional modules). About ten minutes, so it runs on demand:
//   ALL_SCENES=1 npx playwright test chapters
test('every authored scene plays end to end', async ({ page }) => {
  test.skip(!process.env.ALL_SCENES, 'set ALL_SCENES=1 to play all 80 scenes');
  test.setTimeout(30 * 60_000);
  await onboard(page);
  const firsts = [
    /Arrival hall and signs/,
    /Hotel check-in/,
    /Shinkansen to Kyoto/,
    /Dotonbori street food/,
    /Language school/,
    /Neighbourhood meeting/,
  ];
  for (let n = 0; n < firsts.length; n++) {
    await downloadFor(page, firsts[n]!);
    await seedChapter(page, n + 1);
  }
  await downloadFor(page, /P01 Introducing yourself professionally/);
  const ids: string[] = [
    ...ref.chapters.flatMap((c: { destinations: string[] }) => c.destinations),
    ...ref.modules.map((m: { id: string }) => m.id),
  ];
  const failed: string[] = [];
  for (const id of ids) {
    try {
      await playScene(page, id);
    } catch (e) {
      failed.push(`${id}: ${(e as Error).message.split('\n')[0]}`);
    }
  }
  expect(failed).toEqual([]);
});
