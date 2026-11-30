import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SVG_DATA_URL = /^data:image\/svg\+xml;base64,.+/;

// The Preview | Code toggle (<dsf-demo-code>, packages/demo-styles) on every recipe card. The code view must
// show the example files exactly as they are on disk: the page imports the same files as raw text.
// Its behaviour in depth (aria-pressed, keyboard, Copy, scrolling) is covered by the HTML demo's e2e.
const source = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

/** Per card: the tab names, in order, and the file each one shows (relative to src/). */
const cards: Record<string, [name: string, path: string][]> = {
  default: [['App.vue', 'App.vue']], // the README recipe
  headless: [['HeadlessToolbar.vue', 'examples/HeadlessToolbar.vue']],
  'custom-styles': [
    ['CustomStyles.vue', 'examples/CustomStyles.vue'],
    ['custom-styles.css', 'examples/custom-styles.css'],
  ],
  dialog: [['PreviewDialog.vue', 'examples/PreviewDialog.vue']],
  'pen-options': [['PenOptions.vue', 'examples/PenOptions.vue']],
  'side-rail': [['SideRail.vue', 'examples/SideRail.vue']],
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
    await expect(tabs).toHaveText(files.map(([name]) => name));
    for (const [i, [, path]] of files.entries()) {
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      expect(await shownCode(card)).toBe(source(path));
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

for (const id of ['default', 'headless', 'custom-styles', 'pen-options', 'side-rail']) {
  test(`${id}: draw, switch to Code and back, the drawn value is still there`, async ({ page }) => {
    const card = page.getByTestId(id);
    const value = card.getByTestId('value');
    await drawIn(page, card);
    await expect(value).toHaveText(SVG_DATA_URL);
    const drawn = await value.textContent();

    await toggle(card, 'Code').click();
    await expect(card.locator('digital-signature-field')).toBeHidden();
    await toggle(card, 'Preview').click();
    await expect(value).toHaveText(drawn!);
    await expect(card.locator('digital-signature-field')).toBeVisible();
  });
}

test('dialog: save a signature, switch to Code and back, the saved value is still there', async ({ page }) => {
  const card = page.getByTestId('dialog');
  const dialog = card.getByRole('dialog');
  const value = card.getByTestId('value');
  await card.getByRole('button', { name: 'Add signature' }).click();
  await drawIn(page, dialog);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(value).toHaveText(SVG_DATA_URL);
  const saved = await value.textContent();

  await toggle(card, 'Code').click();
  await toggle(card, 'Preview').click();
  await expect(value).toHaveText(saved!);
  await expect(card.getByRole('img', { name: 'Signature preview' })).toBeVisible();
});
