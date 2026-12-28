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
  expect(await css(page.locator('body'), 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  const appBar = page.getByRole('banner');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Default');
  await expect(page.getByLabel('Framework')).toHaveValue('react');
  await expect(appBar.getByRole('link', { name: 'Examples' })).toBeVisible();
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  const defaultCard = page.getByTestId('default');
  await expect(page.getByTestId('default').getByRole('heading', { name: 'Default' })).toBeVisible();
  expect(await css(defaultCard.getByRole('button', { name: 'Submit' }), 'background-color')).toBe(
    'rgb(100, 70, 210)', // primary: the one filled button
  );
  // The field is themed globally through --dsf-*, the custom-styles recipe keeps its own look.
  expect(await css(defaultCard.locator('[part~="area"]'), 'background-color')).toBe('rgb(248, 247, 251)'); // well
  expect(await css(page.getByTestId('custom-styles').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 250, 255)',
  );
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
});
