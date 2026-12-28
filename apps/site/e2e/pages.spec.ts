import { expect, test, type Locator, type Page } from '@playwright/test';

// The assembled Pages site, served the way GitHub Pages serves it (see pages-server.mjs).
const demos = [
  { path: 'angular', name: 'Angular' },
  { path: 'angular-17', name: 'Angular 17' },
  { path: 'react', name: 'React 19' },
  { path: 'vue', name: 'Vue 3' },
  { path: 'html', name: 'HTML' },
];

const examples = [
  { id: 'default', title: 'Default' },
  { id: 'headless', title: 'Headless' },
  { id: 'custom-styles', title: 'Custom styles' },
  { id: 'dialog', title: 'Preview and dialog' },
  { id: 'pen-options', title: 'Pen options' },
  { id: 'side-rail', title: 'Side rail' },
];

/**
 * Collects failed asset requests (missing files under the sub-path). Documents are left out:
 * a deep link's first response is GitHub Pages' 404.html, which is how the fallback works.
 */
function failedRequests(page: Page): string[] {
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document')
      failed.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', (request) => failed.push(`failed ${request.url()}`));
  return failed;
}

/** The demo booted: the shell shows the example and the custom element upgraded (its shadow root holds the drawing area). */
async function expectDemo(page: Page, framework: string, example = 'Default'): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: example })).toBeVisible();
  await expect(page.getByLabel('Framework')).toHaveValue(framework);
  await expect(page.locator('.dsf-demo-card:visible')).toHaveCount(1);
  await expect(page.locator('digital-signature-field [part~="area"]').first()).toBeAttached();
}

const startHeading = (page: Page) => page.getByRole('heading', { level: 1, name: 'Signature field examples' });
/** The start page's example cards. */
const cards = (page: Page) => page.getByRole('navigation', { name: 'Examples' }).getByRole('link');

/** A computed style of the element the locator points at. */
const css = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

/** The shared demo design (packages/demo-styles) loaded from the site root under the sub-path. */
async function expectDesign(page: Page): Promise<void> {
  expect(await css(page.locator('body'), 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  const appBar = page.getByRole('banner');
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(255, 255, 255)'); // canvas
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
}

test('the start page wears the shared demo design and offers every framework and example', async ({ page }) => {
  const failed = failedRequests(page);
  await page.goto('./');
  await expect(startHeading(page)).toBeVisible();
  await expectDesign(page);
  const options = page.getByRole('group', { name: 'Framework' }).getByRole('radio');
  await expect(options).toHaveCount(demos.length);
  for (const { name } of demos) await expect(page.getByRole('radio', { name, exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Angular', exact: true })).toBeChecked();
  await expect(cards(page).getByRole('heading')).toHaveText(examples.map(({ title }) => title));
  expect(failed).toEqual([]);
});

test('picking a framework points every example card at that demo, and the choice is remembered', async ({ page }) => {
  await page.goto('./');
  for (const { path, name } of demos) {
    await page.getByRole('radio', { name, exact: true }).check();
    for (const { id, title } of examples) {
      await expect(cards(page).and(page.getByRole('link', { name: title, exact: true }))).toHaveAttribute(
        'href',
        `${path}/#${id}`,
      );
    }
  }
  await page.getByRole('radio', { name: 'Vue 3' }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Vue 3' })).toBeChecked();
  await cards(page).filter({ hasText: 'Side rail' }).click();
  await expect(page).toHaveURL(/\/digital-signature-field\/vue\/#side-rail$/);
  await expectDemo(page, 'vue', 'Side rail');
});

test('the framework switch opens the same example in the other demo; the start page follows it', async ({ page }) => {
  await page.goto('./html/#dialog');
  await expectDemo(page, 'html', 'Preview and dialog');
  await page.getByLabel('Framework').selectOption({ label: 'React 19' });
  await expect(page).toHaveURL(/\/digital-signature-field\/react\/#dialog$/);
  await expectDemo(page, 'react', 'Preview and dialog');
  await page.getByRole('banner').getByRole('link', { name: 'Examples' }).click();
  await expect(page.getByRole('radio', { name: 'React 19' })).toBeChecked();
});

test('the start page fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

for (const demo of demos) {
  test.describe(`/${demo.path}/`, () => {
    test('opens from the start page with every asset loading under the sub-path', async ({ page }) => {
      const failed = failedRequests(page);
      await page.goto('./');
      await page.getByRole('radio', { name: demo.name, exact: true }).check();
      await cards(page).first().click();
      await expect(page).toHaveURL(new RegExp(`/digital-signature-field/${demo.path}/#default$`));
      await expectDemo(page, demo.path);
      expect(failed).toEqual([]);
    });

    test('a deep link loads the demo and keeps its URL', async ({ page }) => {
      const failed = failedRequests(page);
      await page.goto(`./${demo.path}/some/deep/route?tab=2#sign`);
      await expectDemo(page, demo.path);
      expect(new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toBe(
        `/digital-signature-field/${demo.path}/some/deep/route?tab=2#sign`,
      );
      expect(failed).toEqual([]);
    });

    test('"Examples" goes back to the site root, from a deep link too', async ({ page }) => {
      for (const path of [`./${demo.path}/`, `./${demo.path}/some/deep/route`]) {
        await page.goto(path);
        await expectDemo(page, demo.path);
        const back = page.getByRole('banner').getByRole('link', { name: 'Examples' });
        await expect(back).toHaveAttribute('href', '/digital-signature-field/');
        await back.click();
        await expect(page).toHaveURL(/\/digital-signature-field\/$/);
        await expect(startHeading(page)).toBeVisible();
      }
    });

    test('has every example of the catalog, each with a value panel, in the shared shell', async ({ page }) => {
      for (const { id, title } of examples) {
        await page.goto(`./${demo.path}/#${id}`);
        await expectDemo(page, demo.path, title);
        const card = page.locator(`.dsf-demo-card[data-recipe="${id}"]`);
        await expect(card).toBeVisible();
        await expect(card.locator('.dsf-demo-value').first()).toBeVisible();
      }
      await expectDesign(page);
      const footer = page.getByRole('contentinfo');
      await expect(footer.getByRole('link', { name: 'npm · element' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'npm · angular' })).toBeVisible();
    });

    test('refreshing a deep link still loads the demo', async ({ page }) => {
      await page.goto(`./${demo.path}/some/deep/route`);
      await expectDemo(page, demo.path);
      await page.reload();
      await expectDemo(page, demo.path);
      expect(new URL(page.url()).pathname).toBe(`/digital-signature-field/${demo.path}/some/deep/route`);
    });
  });
}

// The code viewer (<dsf-demo-code>) under the sub-path: the HTML demo fetches its example files by relative
// URL, so a base-path mistake shows up as an empty code panel.
for (const demo of demos) {
  test(`/${demo.path}/: "View code" shows the example's source`, async ({ page }) => {
    const failed = failedRequests(page);
    await page.goto(`./${demo.path}/`);
    await expectDemo(page, demo.path);
    const card = page.locator('.dsf-demo-card').first();
    await card.getByRole('button', { name: 'View code' }).click();
    await expect(card.getByRole('tab').first()).toBeVisible();
    await expect(card.getByRole('tabpanel').locator('code')).toHaveText(/\S/);
    expect(failed).toEqual([]);
  });
}

test('an unknown path outside the demos shows a not-found page linking home', async ({ page }) => {
  const failed = failedRequests(page);
  const response = await page.goto('./no-such-demo/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expectDesign(page);
  expect(failed).toEqual([]);
  await page.getByRole('link', { name: 'See all examples' }).click();
  await expect(page).toHaveURL(/\/digital-signature-field\/$/);
});
