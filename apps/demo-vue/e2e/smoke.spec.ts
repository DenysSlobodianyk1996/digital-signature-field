import { expect, test, type Locator, type Page } from '@playwright/test';

/** Draws one stroke across the drawing area inside `scope` with the real mouse. */
async function drawStroke(page: Page, scope: Locator, y: number): Promise<void> {
  const box = (await scope.locator('[part~="area"]').boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + y);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + y + 20, { steps: 10 });
  await page.mouse.up();
}

test('draw, undo, draw, submit: the form submits an SVG data URL', async ({ page }) => {
  await page.goto('./');
  // The Default section holds the README recipe.
  const section = page.getByTestId('default');
  // The preview image follows the `signature` ref, which is written back through `:value`.
  const preview = section.getByRole('img', { name: 'Your signature' });
  const undo = section.getByRole('button', { name: 'Undo' });

  await drawStroke(page, section, 60);
  await expect(preview).toBeVisible();

  // The write-back kept the undo history: undo still removes the stroke.
  await undo.click();
  await expect(preview).toHaveCount(0);
  await expect(undo).toBeDisabled();

  await drawStroke(page, section, 80);
  await expect(preview).toBeVisible();

  // `labels` passed with `.prop` reached the element.
  await expect(section.getByRole('button', { name: 'Start over' })).toBeVisible();

  await section.getByRole('button', { name: 'Submit' }).click();
  await expect(section.locator('form > output')).toHaveText(/^data:image\/svg\+xml;base64,.+/);
});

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
  await expect(page.getByLabel('Framework')).toHaveValue('vue');
  await expect(appBar.getByRole('link', { name: 'Examples' })).toBeVisible();
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  await expect(page.getByTestId('default').getByRole('heading', { name: 'Default' })).toBeVisible();
  expect(await css(page.getByTestId('default').getByRole('button', { name: 'Submit' }), 'background-color')).toBe(
    'rgb(100, 70, 210)', // primary: the one filled button
  );
  // The field is themed globally through --dsf-*, the custom-styles recipe keeps its own look.
  expect(await css(page.getByTestId('default').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 247, 251)', // well
  );
  expect(await css(page.getByTestId('custom-styles').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 250, 255)',
  );
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
});
