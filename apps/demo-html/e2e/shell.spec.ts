import { expect, test, type Page } from '@playwright/test';

// The page shell every demo shares (<dsf-demo-shell>, packages/demo-styles), tested in depth here, in the demo
// without a framework. The framework switch needs the assembled site: apps/site/e2e/pages.spec.ts.

const examples = ['Default', 'Headless', 'Custom styles', 'Preview and dialog', 'Pen options', 'Side rail'];
const list = (page: Page) => page.getByRole('navigation', { name: 'Examples' });
const sections = (page: Page) => page.getByRole('tablist', { name: 'Sections' });
const heading = (page: Page) => page.getByRole('heading', { level: 1 });

test('the list opens one example at a time and marks it as current', async ({ page }) => {
  await page.goto('./');
  await expect(list(page).getByRole('link')).toHaveText(examples);
  // The list's own title is a label, not a link.
  await expect(list(page).getByRole('heading', { name: 'Examples' }).locator('a, button')).toHaveCount(0);
  await expect(heading(page)).toHaveText('Default');
  for (const title of examples) {
    await list(page).getByRole('link', { name: title }).click();
    await expect(heading(page)).toHaveText(title);
    await expect(list(page).locator('[aria-current="page"]')).toHaveText(title);
    await expect(page.locator('.dsf-demo-card:visible')).toHaveCount(1);
    await expect(page).toHaveTitle(`${title} · HTML · Signature Field`);
  }
  await page.goBack();
  await expect(heading(page)).toHaveText('Pen options');
});

test('an unknown hash shows the first example and keeps the URL', async ({ page }) => {
  await page.goto('./#nope');
  await expect(heading(page)).toHaveText('Default');
  await expect(page.getByTestId('default')).toBeVisible();
  expect(new URL(page.url()).hash).toBe('#nope');
});

test('a drawn signature survives visiting another example and another tab', async ({ page }) => {
  await page.goto('./#headless');
  const card = page.getByTestId('headless');
  const box = (await card.locator('[part~="area"]').boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 80, { steps: 10 });
  await page.mouse.up();
  const drawn = await card.getByTestId('value').textContent();
  expect(drawn).toMatch(/^data:image/);

  await list(page).getByRole('link', { name: 'Side rail' }).click();
  await expect(card).toBeHidden();
  await list(page).getByRole('link', { name: 'Headless' }).click();
  await sections(page).getByRole('tab', { name: 'API' }).click();
  await expect(card).toBeHidden();
  await sections(page).getByRole('tab', { name: 'Example' }).click();
  await expect(card.getByTestId('value')).toHaveText(drawn!);
  await expect(card.getByRole('button', { name: 'Undo' })).toBeEnabled();
});

test('the API tab lists what the example uses, the Styling tab the styling hooks', async ({ page }) => {
  await page.goto('./#pen-options');
  await sections(page).getByRole('tab', { name: 'API' }).click();
  const api = page.getByRole('tabpanel', { name: 'API' });
  await expect(api.locator('dt')).toHaveText([
    'actions',
    'actions-position / actionsPosition',
    'penColors',
    'pressure',
    /^download\(/,
  ]);
  await expect(api).toContainText('Swatches shown by the color action.');

  // Arrow keys move between the tabs; Home and End jump.
  await page.keyboard.press('ArrowRight');
  await expect(sections(page).getByRole('tab', { name: 'Styling' })).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Styling' })).toContainText('--dsf-area-bg');
  await page.keyboard.press('Home');
  await expect(page.getByRole('tabpanel', { name: 'Example' })).toBeVisible();
});

test('the theme follows the system until the reader picks one, which a reload keeps', async ({ page }) => {
  const background = () => page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  expect(await background()).toBe('rgb(19, 18, 24)');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  expect(await background()).toBe('rgb(255, 255, 255)');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  expect(await background()).toBe('rgb(255, 255, 255)');
  // The drawing area is paper in both themes: the default ink is black.
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  const area = page.getByTestId('default').locator('[part~="area"]');
  expect(await area.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(248, 247, 251)');
});

test('on a narrow screen a menu button opens the examples list', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  const menu = page.getByRole('button', { name: 'Examples list' });
  await expect(list(page)).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(list(page)).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await list(page).getByRole('link', { name: 'Side rail' }).click();
  await expect(list(page)).toBeHidden();
  await expect(heading(page)).toHaveText('Side rail');
  await expect(heading(page)).toBeFocused();
  for (const id of ['default', 'headless', 'custom-styles', 'dialog', 'pen-options', 'side-rail']) {
    await page.goto(`./#${id}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  }
});

test('served on its own, the demo offers no other framework', async ({ page }) => {
  test.skip((process.env.DSF_DEMO_BASE ?? '/') !== '/', 'under a sub-path the other demos are next to it');
  await page.goto('./');
  await expect(page.getByLabel('Framework')).toBeDisabled();
});
