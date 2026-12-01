import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SVG_DATA_URL = /^data:image\/svg\+xml;base64,.+/;

// The Preview | Code toggle (<dsf-demo-code>, packages/demo-styles) on every recipe card. The code view
// must show the example files exactly as they are on disk: the page fetches the same files it shows.
const example = (name: string) => readFileSync(new URL(`../src/examples/${name}`, import.meta.url), 'utf8');

const cards: Record<string, string[]> = {
  default: ['default.html', 'default.js'],
  headless: ['headless.html', 'headless.js'],
  'custom-styles': ['custom-styles.html', 'custom-styles.css', 'custom-styles.js'],
  dialog: ['dialog.html', 'dialog.js'],
  'pen-options': ['pen-options.html', 'pen-options.js'],
  'side-rail': ['side-rail.html', 'side-rail.js'],
};

const toggle = (card: Locator, name: 'Preview' | 'Code') =>
  card.getByRole('group', { name: 'View' }).getByRole('button', { name, exact: true });
/** The text of the card's visible code (the active file tab), exactly as rendered. */
const shownCode = (card: Locator) => card.getByRole('tabpanel').locator('code').textContent();

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

for (const [id, files] of Object.entries(cards)) {
  test(`${id}: Code shows one tab per example file, with the file's text`, async ({ page }) => {
    const card = page.getByTestId(id);
    await toggle(card, 'Code').click();
    const tabs = card.getByRole('tab');
    await expect(tabs).toHaveText(files);
    for (const [i, name] of files.entries()) {
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      expect(await shownCode(card)).toBe(example(name));
    }
  });
}

/** Draws one stroke with the real mouse across the drawing area inside `scope`. */
async function drawIn(page: Page, scope: Locator): Promise<void> {
  const area = scope.locator('[part~="area"]');
  await area.scrollIntoViewIfNeeded();
  const box = (await area.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 80, { steps: 10 });
  await page.mouse.up();
}

test('draw, switch to Code and back: the drawn value is still there', async ({ page }) => {
  const card = page.getByTestId('headless');
  const value = card.getByTestId('value');
  await drawIn(page, card);
  await expect(value).toHaveText(SVG_DATA_URL);
  const drawn = await value.textContent();

  await toggle(card, 'Code').click();
  await toggle(card, 'Preview').click();
  await expect(value).toHaveText(drawn!);
  await expect(card.getByRole('button', { name: 'Undo' })).toBeEnabled();
});

test('the toggle reports its mode with aria-pressed; Code hides the preview without removing it', async ({ page }) => {
  const card = page.getByTestId('pen-options');
  const field = card.locator('digital-signature-field');
  const heading = card.getByRole('heading', { name: 'Actions bar above, with pen options' });
  await expect(toggle(card, 'Preview')).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle(card, 'Code')).toHaveAttribute('aria-pressed', 'false');
  await expect(field).toBeVisible();
  await expect(card.getByRole('tabpanel')).toBeHidden();

  await toggle(card, 'Code').click();
  await expect(toggle(card, 'Preview')).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle(card, 'Code')).toHaveAttribute('aria-pressed', 'true');
  await expect(field).toBeHidden();
  await expect(field).toHaveCount(1); // hidden, still in the page
  await expect(card.getByRole('tabpanel')).toBeVisible();
  await expect(heading).toBeVisible(); // the card header stays in both modes

  await toggle(card, 'Preview').click();
  await expect(field).toBeVisible();
  await expect(card.getByRole('tabpanel')).toBeHidden();
  await expect(heading).toBeVisible();
});

test('cards toggle independently', async ({ page }) => {
  const dialog = page.getByTestId('dialog');
  const headless = page.getByTestId('headless');
  await toggle(dialog, 'Code').click();
  await expect(dialog.getByRole('tabpanel')).toBeVisible();
  await expect(headless.locator('digital-signature-field')).toBeVisible();
  await expect(toggle(headless, 'Preview')).toHaveAttribute('aria-pressed', 'true');
});

test('file tabs follow the ARIA tab pattern with the arrow keys', async ({ page }) => {
  const card = page.getByTestId('custom-styles');
  await toggle(card, 'Code').click();
  const tabs = card.getByRole('tab');
  const panel = card.getByRole('tabpanel');
  await expect(card.getByRole('tablist', { name: 'Files' })).toBeVisible();
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAccessibleName('custom-styles.html');

  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'false');
  expect(await shownCode(card)).toBe(example('custom-styles.css'));

  await page.keyboard.press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await page.keyboard.press('ArrowRight'); // wraps
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft'); // wraps back
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAccessibleName('custom-styles.js');
  // Only the selected tab is in the tab order.
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '-1');
  await expect(tabs.nth(2)).toHaveAttribute('tabindex', '0');
});

test('setting files again keeps the active tab when the file names are the same, and resets it when not', async ({
  page,
}) => {
  const card = page.getByTestId('custom-styles');
  const view = card.locator('dsf-demo-code');
  await toggle(card, 'Code').click();
  await card.getByRole('tab', { name: 'custom-styles.css' }).click();

  // A framework re-render hands the element a new array of the same files.
  await view.evaluate((el: HTMLElement & { files: { name: string; code: string }[] }) => {
    el.files = el.files.map((file) => ({ ...file }));
  });
  await expect(card.getByRole('tab', { name: 'custom-styles.css' })).toHaveAttribute('aria-selected', 'true');

  await view.evaluate((el: HTMLElement & { files: { name: string; code: string }[] }) => {
    el.files = [{ name: 'other.js', code: '' }, ...el.files];
  });
  await expect(card.getByRole('tab', { name: 'other.js' })).toHaveAttribute('aria-selected', 'true');
});

test('Copy puts the active file on the clipboard and confirms it', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are granted in Chromium only');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const card = page.getByTestId('dialog');
  await toggle(card, 'Code').click();
  await card.getByRole('tab', { name: 'dialog.js' }).click();
  await card.getByRole('button', { name: 'Copy' }).click();
  await expect(card.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(example('dialog.js'));
  await expect(card.getByRole('button', { name: 'Copy' })).toBeVisible(); // the confirmation is short
});

test('long lines scroll inside the code view instead of widening the card', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const card = page.getByTestId('default');
  await toggle(card, 'Code').click();
  await card.getByRole('tab', { name: 'default.js' }).click();
  const pre = card.getByRole('tabpanel').locator('pre');
  const { scrollWidth, clientWidth, overflowX } = await pre.evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    overflowX: getComputedStyle(el).overflowX,
  }));
  expect(scrollWidth).toBeGreaterThan(clientWidth);
  expect(overflowX).toBe('auto');
  const cardBox = (await card.boundingBox())!;
  const preBox = (await pre.boundingBox())!;
  expect(preBox.x + preBox.width).toBeLessThanOrEqual(cardBox.x + cardBox.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
