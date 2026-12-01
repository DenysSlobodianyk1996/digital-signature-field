import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SVG_DATA_URL = /^data:image\/svg\+xml;base64,.+/;

// The Preview | Code toggle (<dsf-demo-code>, packages/demo-styles) on every recipe card. The code view must
// show the example files exactly as they are on disk (the app imports each one a second time as raw text).
// The toggle's own behaviour (aria-pressed, keyboard, Copy, scrolling) is covered by the HTML demo.
const source = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

/** Each card's example files, in tab order, by path under src/. The tab shows the file name. */
const cards: Record<string, string[]> = {
  default: ['App.tsx', 'SignatureInput.tsx'],
  headless: ['examples/HeadlessToolbar.tsx'],
  'custom-styles': ['examples/CustomStyles.tsx', 'examples/custom-styles.css'],
  dialog: ['examples/SignatureDialog.tsx'],
  'pen-options': ['examples/PenOptions.tsx'],
  'side-rail': ['examples/SideRail.tsx'],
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
    await expect(tabs).toHaveText(files.map((path) => path.split('/').pop()!));
    for (const [i, path] of files.entries()) {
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

test('draw, switch to Code and back: the drawn value is still there', async ({ page }) => {
  const card = page.getByTestId('headless');
  const value = card.getByTestId('value');
  await drawIn(page, card);
  await expect(value).toHaveText(SVG_DATA_URL);
  const drawn = await value.textContent();

  await toggle(card, 'Code').click();
  await expect(card.locator('digital-signature-field')).toBeHidden();
  await toggle(card, 'Preview').click();
  await expect(value).toHaveText(drawn!);
  await expect(card.getByRole('button', { name: 'Undo' })).toBeEnabled();
});

test('default: the chosen file tab survives a value change', async ({ page }) => {
  const card = page.getByTestId('default');
  const tab = card.getByRole('tab', { name: 'SignatureInput.tsx' });
  await toggle(card, 'Code').click();
  await tab.click();
  await toggle(card, 'Preview').click();
  await drawIn(page, card);
  await expect(card.getByTestId('value')).toHaveText(SVG_DATA_URL);

  await toggle(card, 'Code').click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
});
