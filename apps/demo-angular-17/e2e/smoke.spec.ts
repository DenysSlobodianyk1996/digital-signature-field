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

test('reactive forms (dsfCva): drawing sets the bound form value to an SVG data URL', async ({ page }) => {
  await page.goto('/');
  const section = page.getByTestId('reactive-forms');
  await expect(section.getByTestId('value')).toHaveText('null');
  await expect(section.getByTestId('status')).toHaveText('invalid');

  await drawIn(page, section);

  await expect(section.getByTestId('value')).toHaveText(/^data:image\/svg\+xml;base64,/);
  await expect(section.getByTestId('status')).toHaveText('valid');
});

test('template-driven forms (dsfCva ngModel): drawing sets the bound model to an SVG data URL', async ({ page }) => {
  await page.goto('/');
  const section = page.getByTestId('template-driven-forms');
  await expect(section.getByTestId('value')).toHaveText('null');
  await expect(section.getByTestId('status')).toHaveText('invalid');

  await drawIn(page, section);

  await expect(section.getByTestId('value')).toHaveText(/^data:image\/svg\+xml;base64,/);
  await expect(section.getByTestId('status')).toHaveText('valid');
});

test('template-driven forms: the status chip reads invalid from the first render, with no flash of valid', async ({
  page,
}) => {
  // Records every text the chip ever has, including ones replaced before an observer callback runs.
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { chipTexts: string[] }).chipTexts = seen;
    const inChip = (node: Node) =>
      !!node.parentElement?.closest('[data-testid="template-driven-forms"] [data-testid="status"]');
    const record = (text: string | null | undefined) => {
      const t = text?.trim();
      if (t && seen.at(-1) !== t) seen.push(t);
    };
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData' && inChip(m.target)) record(m.oldValue);
      }
      const chip = document.querySelector('[data-testid="template-driven-forms"] [data-testid="status"]');
      record(chip?.textContent);
    }).observe(document, { subtree: true, childList: true, characterData: true, characterDataOldValue: true });
  });
  await page.goto('/');
  await expect(page.getByTestId('template-driven-forms').getByTestId('status')).toHaveText('invalid');
  expect(await page.evaluate(() => (window as unknown as { chipTexts: string[] }).chipTexts)).toEqual(['invalid']);
});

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
  await expect(page.getByLabel('Framework')).toHaveValue('angular-17');
  await expect(appBar.getByRole('link', { name: 'Examples' })).toBeVisible();
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  await expect(page.getByTestId('default').getByRole('heading', { name: 'Default' })).toBeVisible();
  // The form status is a chip: invalid (error container) until the required field has a value.
  const reactive = page.getByTestId('reactive-forms');
  const status = reactive.getByTestId('status');
  await expect(status).toHaveText('invalid');
  expect(await css(status, 'background-color')).toBe('rgb(246, 212, 212)');
  await drawIn(page, reactive);
  await expect(status).toHaveText('valid');
  expect(await css(status, 'background-color')).toBe('rgb(205, 232, 209)'); // success container
  // The field is themed globally through --dsf-*, the custom-styles recipe keeps its own look.
  expect(await css(page.getByTestId('default').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 247, 251)', // well
  );
  expect(await css(page.getByTestId('custom-styles').locator('[part~="area"]'), 'background-color')).toBe(
    'rgb(248, 250, 255)',
  );
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
});
