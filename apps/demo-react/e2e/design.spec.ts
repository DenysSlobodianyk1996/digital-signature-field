import { expect, test, type Locator } from '@playwright/test';

test('the shared demo design (demo-styles.css) styles the shell and themes the fields', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });
  await page.goto('./');
  const css = (locator: Locator, property: string) =>
    locator.first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

  expect(failed).toEqual([]);
  expect(await css(page.locator('body'), 'background-color')).toBe('rgb(142, 142, 149)'); // canvas
  const appBar = page.getByRole('banner');
  await expect(appBar.getByRole('heading', { level: 1 })).toHaveText('digital-signature-field · React 19');
  await expect(appBar.getByRole('link', { name: 'All demos' })).toBeVisible();
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(38, 38, 44)'); // bar
  const defaultCard = page.getByTestId('default');
  expect(await css(defaultCard, 'background-color')).toBe('rgb(232, 232, 235)'); // surface
  expect(await css(defaultCard.getByRole('button', { name: 'Submit' }), 'background-color')).toBe(
    'rgb(100, 70, 210)', // primary: the one filled button
  );
  // The field is themed globally through --dsf-*, the custom-styles recipe keeps its own look.
  expect(await css(defaultCard.locator('[part~="area"]'), 'background-color')).toBe('rgb(245, 245, 247)'); // well
  expect(await css(page.getByTestId('custom-styles').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 250, 255)',
  );
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
});
