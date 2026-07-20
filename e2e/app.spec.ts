import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/ShinyWheel/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});
test('complete, persist, change modes, restore, queue, favorite', async ({ page }) => {
  await page.getByRole('button', { name: /Find my next hunt/ }).click();
  const name = (await page.locator('.identity h1').textContent())!;
  await page.getByRole('button', { name: 'Mark Complete' }).click();
  for (let i = 0; i < 8; i++) {
    await page.getByRole('button', { name: /Find/ }).click();
    await expect(page.locator('.identity h1')).not.toHaveText(name);
  }
  await page.reload();
  await page.getByRole('button', { name: 'Pure Random' }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: /Find/ }).click();
    await expect(page.locator('.identity h1')).not.toHaveText(name);
  }
  await page.getByRole('button', { name: 'Completed' }).click();
  await page.getByRole('button', { name: /Restore/ }).click();
  await page.getByRole('button', { name: 'Restore target' }).click();
  await page.getByRole('button', { name: 'Hunt', exact: true }).click();
  await page.getByRole('button', { name: /Find/ }).click();
  await page.getByRole('button', { name: 'Favorite' }).click();
  await page.getByRole('button', { name: 'Add to Queue' }).click();
  await expect(page.getByRole('button', { name: 'Favorited' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'In Queue' })).toBeVisible();
});
test('keyboard dialog and artwork fallback', async ({ page }) => {
  await page.getByRole('button', { name: /Find/ }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: /Details/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.route(/official-artwork/, (r) => r.abort());
  await page.reload();
  await page.getByRole('button', { name: /Find/ }).click();
  await expect(page.getByText('Artwork unavailable')).toBeVisible();
});
test('mobile nav', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Progress' }).click();
  await expect(page.getByRole('heading', { name: 'Progress' })).toBeVisible();
});
