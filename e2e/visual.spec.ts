import { test, expect } from '@playwright/test';
import targets from '../src/data/targets.json' with { type: 'json' };
import { defaultState } from '../src/domain/state';

const sizes = [
  { name: 'desktop-1440', width: 1440, height: 1000 },
  { name: 'laptop-1024', width: 1024, height: 900 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-320', width: 320, height: 700 },
];

test('capture reviewed responsive states', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  test.setTimeout(90_000);
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto('/ShinyWheel/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole('button', { name: /Find my next hunt/ }).click();
    await expect(page.locator('.identity h1')).toBeVisible();
    await page.locator('.artwork').waitFor({ state: 'visible' });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: `public/screenshots/${size.name}-hunt-dark-scarlet.png`,
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Violet' }).click();
  await page.getByRole('checkbox', { name: 'Dark mode' }).uncheck();
  await page.getByRole('button', { name: 'Hunt', exact: true }).click();
  await page.screenshot({ path: 'public/screenshots/desktop-light-violet.png', fullPage: true });
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  await page.getByRole('button', { name: 'Completed' }).click();
  await page.screenshot({ path: 'public/screenshots/completed-hunts.png', fullPage: true });
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.screenshot({ path: 'public/screenshots/progress-dashboard.png', fullPage: true });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.screenshot({ path: 'public/screenshots/settings.png', fullPage: true });
  await page.getByRole('button', { name: 'Hunt', exact: true }).click();
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.reload();
  await page.locator('.filter-button').click();
  await page.screenshot({ path: 'public/screenshots/filters-tablet.png', fullPage: true });
  await page.evaluate(
    ({ state, ids }) => {
      const completed = Object.fromEntries(
        ids.map((id: string) => [id, { targetId: id, completedAt: new Date().toISOString() }]),
      );
      localStorage.setItem('shinywheel:state:v2', JSON.stringify({ ...state, completed }));
    },
    { state: defaultState, ids: targets.map((target) => target.id) },
  );
  await page.reload();
  await page.getByRole('button', { name: /Find my next hunt/ }).click();
  await page.screenshot({ path: 'public/screenshots/empty-eligible-pool.png', fullPage: true });
  await page.evaluate(() => localStorage.clear());
  await page.route(/official-artwork/, (route) => route.abort());
  await page.reload();
  await page.getByRole('button', { name: /Find my next hunt/ }).click();
  await expect(page.getByText('Artwork unavailable')).toBeVisible();
  await page.screenshot({ path: 'public/screenshots/artwork-fallback.png', fullPage: true });
});
