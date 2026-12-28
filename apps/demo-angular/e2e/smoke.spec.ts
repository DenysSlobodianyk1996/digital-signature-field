import { expect, test, type Locator, type Page } from '@playwright/test';

/** Draws one stroke with the real mouse across the signature field inside `section`. */
async function drawIn(page: Page, section: Locator): Promise<void> {
  const box = await section.locator('digital-signature-field').boundingBox();
  if (!box) throw new Error('signature field not visible');
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 60, { steps: 5 });
  await page.mouse.move(box.x + 160, box.y + 40, { steps: 5 });
  await page.mouse.up();
}

const SVG_DATA_URL = /^data:image\/svg\+xml;base64,/;

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

for (const binding of ['signal-forms', 'reactive-forms'] as const) {
  test(`${binding}: drawing sets the bound form value to an SVG data URL`, async ({ page }) => {
    const section = page.getByTestId(binding);
    await expect(section.getByTestId('value')).toHaveText('null');
    await expect(section.getByTestId('status')).toHaveText('invalid');

    await drawIn(page, section);

    await expect(section.getByTestId('value')).toHaveText(SVG_DATA_URL);
    await expect(section.getByTestId('status')).toHaveText('valid');
  });
}

test('the shared demo design (demo-styles.css) styles the shell and themes the fields', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });
  await page.goto('/');
  const css = (locator: Locator, property: string) =>
    locator.first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

  expect(failed).toEqual([]);
  expect(await css(page.locator('body'), 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  const appBar = page.getByRole('banner');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Default');
  await expect(page.getByLabel('Framework')).toHaveValue('angular');
  await expect(appBar.getByRole('link', { name: 'Examples' })).toBeVisible();
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  await expect(page.getByTestId('default').getByRole('heading', { name: 'Default' })).toBeVisible();
  // The status is a chip: error colours while the required control is empty.
  expect(await css(page.getByTestId('signal-forms').getByTestId('status'), 'background-color')).toBe(
    'rgb(246, 212, 212)', // error-container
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
