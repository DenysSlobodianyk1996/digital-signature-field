// Assembles the GitHub Pages site (ADR-0010): builds each demo app with its base path set to
// its Pages sub-path, copies the builds into one site directory (apps/site/dist), and adds the
// site index and the 404.html fallback that sends deep links back to the right demo.
import { execFileSync } from 'node:child_process';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const workspace = fileURLToPath(new URL('../../../', import.meta.url));
const src = new URL('../src/', import.meta.url);
const out = fileURLToPath(new URL('../dist/', import.meta.url));

// Where GitHub Pages serves the project site (https://<owner>.github.io/<repo>/). Must end in `/`.
const siteBase = process.env.DSF_SITE_BASE ?? '/digital-signature-field/';

/**
 * Pages sub-path -> Nx project and its build output (the directory holding index.html).
 * `baseElement`: the page loads its files by relative URL and has no `<base>` of its own, so it gets
 * one: after a deep link's URL is restored, relative URLs must still resolve against the demo root.
 */
const demos = [
  { path: 'angular', project: 'demo-angular', dist: 'apps/demo-angular/dist/browser' },
  { path: 'angular-17', project: 'demo-angular-17', dist: 'apps/demo-angular-17/dist/browser' },
  { path: 'react', project: 'demo-react', dist: 'apps/demo-react/dist' },
  { path: 'vue', project: 'demo-vue', dist: 'apps/demo-vue/dist' },
  { path: 'html', project: 'demo-html', dist: 'apps/demo-html/dist', baseElement: true },
];

// Runs first in every demo page: restores the deep link that 404.html folded into `?dsf-route=`,
// before the app (and any client-side router) reads the URL.
const restoreRoute = `<script>(function(){var q=new URLSearchParams(location.search),r=q.get('dsf-route');if(r!==null)history.replaceState(null,'',location.pathname+r.replace(/^\\//,'')+location.hash);})();</script>`;

await rm(out, { recursive: true, force: true });

for (const demo of demos) {
  const base = `${siteBase}${demo.path}/`;
  console.log(`\nBuilding ${demo.project} for ${base}`);
  execFileSync('pnpm', ['nx', 'build', demo.project, '--outputStyle=static'], {
    cwd: workspace,
    stdio: 'inherit',
    env: { ...process.env, DSF_DEMO_BASE: base },
  });
  const target = `${out}${demo.path}`;
  await cp(`${workspace}${demo.dist}`, target, { recursive: true });
  const index = `${target}/index.html`;
  const html = await readFile(index, 'utf8');
  if (!html.includes('<head>')) throw new Error(`${demo.project}: no <head> in ${index}`);
  const head = demo.baseElement ? `<base href="${base}" />\n    ${restoreRoute}` : restoreRoute;
  await writeFile(index, html.replace('<head>', `<head>\n    ${head}`));
}

// The shared demo design (packages/demo-styles, built first through Nx): the stylesheet and modules, linked
// base-relatively by both pages, and the catalog and page chrome the pages are filled from.
const demoStyles = `${workspace}packages/demo-styles/dist/`;
for (const file of await readdir(demoStyles)) {
  if (!file.endsWith('.d.ts')) await cp(`${demoStyles}${file}`, `${out}${file}`);
}
const { examples, frameworks } = await import(pathToFileURL(`${demoStyles}demo-catalog.js`).href);
const { footerHtml, topBarHtml } = await import(pathToFileURL(`${demoStyles}demo-chrome.js`).href);

const paths = demos.map((demo) => demo.path);
if (frameworks.map(({ id }) => id).sort().join() !== [...paths].sort().join())
  throw new Error('demo-catalog.ts `frameworks` and the demos built here differ');

/** Lets a long camel-case name wrap between its words in a narrow tile. */
const breakable = (text) => text.replace(/([a-z])([A-Z])/g, '$1<wbr>$2');

const parts = {
  SITE_BASE: siteBase,
  DEMO_PATHS: JSON.stringify(paths),
  TOP_BAR: topBarHtml(siteBase),
  FOOTER: footerHtml(),
  FRAMEWORKS: frameworks
    .map(
      ({ id, name, summary }, i) =>
        `<label><strong>${name}</strong><span>${breakable(summary)}</span><input type="radio" name="framework" value="${id}" aria-label="${name}"${i ? '' : ' checked'} /></label>`,
    )
    .join('\n        '),
  // demo-site.js points these at the picked framework; without JavaScript they open the first one.
  EXAMPLES: examples
    .map(
      ({ id, title, summary, art }) =>
        `<a href="${frameworks[0].id}/#${id}" aria-label="${title}"><svg viewBox="0 0 360 176" aria-hidden="true">${art}</svg><h3>${title}</h3><p>${summary}</p></a>`,
    )
    .join('\n        '),
};
const fill = (html) => html.replace(/%([A-Z_]+)%/g, (_, name) => parts[name]);
await writeFile(`${out}index.html`, fill(await readFile(new URL('index.html', src), 'utf8')));
await writeFile(`${out}404.html`, fill(await readFile(new URL('404.html', src), 'utf8')));
// Serve files as-is (no Jekyll processing of the build output).
await writeFile(`${out}.nojekyll`, '');

console.log(`\nPages site assembled in ${out} for ${siteBase}`);
