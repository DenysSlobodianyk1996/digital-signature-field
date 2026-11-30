import { expect, test, type Locator, type Page } from '@playwright/test';

// The assembled Pages site, served the way GitHub Pages serves it (see pages-server.mjs).
const demos = [
  { path: 'angular', link: 'Angular', heading: 'digital-signature-field · Angular' },
  { path: 'angular-17', link: 'Angular 17', heading: 'digital-signature-field · Angular 17' },
  { path: 'react', link: 'React 19', heading: 'digital-signature-field · React 19' },
  { path: 'vue', link: 'Vue 3', heading: 'digital-signature-field · Vue 3' },
  { path: 'html', link: 'HTML', heading: 'digital-signature-field · HTML' },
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

/** The demo booted: its heading rendered and the custom element upgraded (its shadow root holds the drawing area). */
async function expectDemo(page: Page, heading: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  await expect(page.locator('digital-signature-field [part~="area"]').first()).toBeVisible();
}

/** A computed style of the element the locator points at. */
const css = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

/** The shared demo design (packages/demo-styles) loaded from the site root under the sub-path. */
async function expectDesign(page: Page): Promise<void> {
  expect(await css(page.locator('body'), 'background-color')).toBe('rgb(142, 142, 149)'); // canvas
  const appBar = page.getByRole('banner');
  expect(await css(appBar, 'position')).toBe('sticky');
  expect(await css(appBar, 'background-color')).toBe('rgb(38, 38, 44)'); // bar
  await expect(appBar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toBeVisible();
  await expect(page.locator('.dsf-demo-intro')).toBeVisible();
}

test('the site root links every demo', async ({ page }) => {
  await page.goto('./');
  for (const demo of demos) {
    await expect(page.getByRole('link', { name: demo.link, exact: true })).toHaveAttribute('href', `${demo.path}/`);
  }
});

test('the site root wears the shared demo design', async ({ page }) => {
  const failed = failedRequests(page);
  await page.goto('./');
  await expect(page.getByRole('banner').getByRole('heading', { level: 1 })).toHaveText(
    'digital-signature-field · demos',
  );
  await expectDesign(page);
  const cards = page.getByRole('navigation').getByRole('link');
  await expect(cards).toHaveText([/^Angular/, /^Angular 17/, /^React 19/, /^Vue 3/, /^HTML/]);
  for (const card of await cards.all()) {
    expect(await css(card, 'background-color')).toBe('rgb(232, 232, 235)'); // surface
  }
  expect(failed).toEqual([]);
});

for (const demo of demos) {
  test.describe(`/${demo.path}/`, () => {
    test('opens from the index with every asset loading under the sub-path', async ({ page }) => {
      const failed = failedRequests(page);
      await page.goto('./');
      await page.getByRole('link', { name: demo.link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/digital-signature-field/${demo.path}/$`));
      await expectDemo(page, demo.heading);
      expect(failed).toEqual([]);
    });

    test('a deep link loads the demo and keeps its URL', async ({ page }) => {
      const failed = failedRequests(page);
      await page.goto(`./${demo.path}/some/deep/route?tab=2#sign`);
      await expectDemo(page, demo.heading);
      expect(new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toBe(
        `/digital-signature-field/${demo.path}/some/deep/route?tab=2#sign`,
      );
      expect(failed).toEqual([]);
    });

    test('"All demos" goes back to the site root, from a deep link too', async ({ page }) => {
      for (const path of [`./${demo.path}/`, `./${demo.path}/some/deep/route`]) {
        await page.goto(path);
        await expectDemo(page, demo.heading);
        const back = page.getByRole('link', { name: 'All demos' });
        await expect(back).toHaveAttribute('href', '/digital-signature-field/');
        await back.click();
        await expect(page).toHaveURL(/\/digital-signature-field\/$/);
        await expect(page.getByRole('heading', { level: 1, name: 'digital-signature-field · demos' })).toBeVisible();
      }
    });

    test('has the shared page structure: app bar, intro, cards with value panels, footer', async ({ page }) => {
      await page.goto(`./${demo.path}/`);
      await expectDemo(page, demo.heading);
      await expectDesign(page);
      const appBar = page.getByRole('banner');
      await expect(appBar.getByRole('link', { name: 'All demos' })).toBeVisible();
      await expect(appBar.locator('.dsf-demo-chip--primary')).toBeVisible();
      const main = page.getByRole('main');
      await expect(main.locator('.dsf-demo-intro')).toBeVisible();
      await expect(main.locator('.dsf-demo-card').first()).toBeVisible();
      await expect(main.locator('.dsf-demo-card .dsf-demo-value').first()).toBeVisible();
      const footer = page.getByRole('contentinfo');
      await expect(footer.getByRole('link', { name: 'npm · element' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'npm · angular' })).toBeVisible();
    });

    test('refreshing a deep link still loads the demo', async ({ page }) => {
      await page.goto(`./${demo.path}/some/deep/route`);
      await expectDemo(page, demo.heading);
      await page.reload();
      await expectDemo(page, demo.heading);
      expect(new URL(page.url()).pathname).toBe(`/digital-signature-field/${demo.path}/some/deep/route`);
    });
  });
}

// The Preview | Code toggle (<dsf-demo-code>) under the sub-path: the HTML demo fetches its example files by
// relative URL, so a base-path mistake shows up as an empty code view.
for (const demo of demos.filter((d) => ['html', 'react', 'vue', 'angular', 'angular-17'].includes(d.path))) {
  test(`/${demo.path}/: a recipe card switches to Code and shows its source`, async ({ page }) => {
    const failed = failedRequests(page);
    await page.goto(`./${demo.path}/`);
    await expectDemo(page, demo.heading);
    const card = page.locator('.dsf-demo-card').first();
    await card.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Code', exact: true }).click();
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
  await page.getByRole('link', { name: 'All demos' }).click();
  await expect(page).toHaveURL(/\/digital-signature-field\/$/);
});
