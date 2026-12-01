// The demo has nothing to compile: the build copies the page (src/, with its examples/), the element's
// package build (packages/element/dist, as dist/element/) and the shared demo stylesheet and code-view
// element (packages/demo-styles, as dist/demo-styles.css and dist/demo-code.js) into dist/, which any
// static server can serve under any path.
import { cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const app = new URL('../', import.meta.url);
const out = fileURLToPath(new URL('dist/', app));
const element = fileURLToPath(new URL('../../packages/element/dist/', app));
const demoStyles = fileURLToPath(new URL('../../packages/demo-styles/dist/', app));

await rm(out, { recursive: true, force: true });
await cp(fileURLToPath(new URL('src/', app)), out, { recursive: true });
await cp(element, `${out}element/`, { recursive: true, filter: (path) => !path.endsWith('.d.ts') });
for (const file of ['demo-styles.css', 'demo-code.js']) await cp(`${demoStyles}${file}`, `${out}${file}`);
console.log(`demo-html assembled in ${out}`);
