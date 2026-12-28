# demo-html

Plain HTML demo of `<digital-signature-field>`: one static [`index.html`](src/index.html), one ES module ([`main.js`](src/main.js)), a stylesheet, and one example per recipe card in [`src/examples/`](src/examples). No framework, no bundler, no compile step.

Live: <https://denysslobodianyk1996.github.io/digital-signature-field/html/>

## Run it

From the repository root:

```bash
pnpm install
pnpm nx serve demo-html   # builds, then serves dist/ at http://localhost:4339
pnpm nx e2e demo-html     # Playwright smoke tests against dist/ (port 4339)
```

`nx build demo-html` builds the element package and `demo-styles` first, then copies `src/` (with `examples/`), `packages/element/dist` (as `dist/element/`) and the stylesheet and modules of `packages/demo-styles/dist` into `apps/demo-html/dist`. The page shell, cards and field theme come from that stylesheet ([`packages/demo-styles`](../../packages/demo-styles)); `src/styles.css` holds only this demo's own rules. An import map in `index.html` maps `@digital-signature-field/element` to `./element/index.js`, so the examples import the element by its package name, and the page loads everything by relative URL, so `dist/` works from any static server under any path. `DSF_DEMO_BASE=/some/path/` serves and tests it under a sub-path; GitHub Pages uses `/digital-signature-field/html/`.

## On a real page

Load the element from npm through a CDN instead of the local build, with one line:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@digital-signature-field/element@1/+esm"></script>
```

or, inside your own module, `import 'https://cdn.jsdelivr.net/npm/@digital-signature-field/element@1/+esm';`. With a bundler, `npm i @digital-signature-field/element` and `import '@digital-signature-field/element';` (see the root [README](../../README.md#vanilla-js)).

## What each section shows

The page around the cards is the shared `<dsf-demo-shell>`, which shows the example in the URL hash (`#dialog`); every card has a **View code** button (`<dsf-demo-code>`). Both come from [`packages/demo-styles`](../../packages/demo-styles). Each card is a shell in `index.html` (heading, description, value panel) plus its example in [`src/examples/`](src/examples): a markup fragment (`<card>.html`), a module (`<card>.js`) and, for Custom styles, a stylesheet (`custom-styles.css`, linked in `index.html`). They hold only what you would write: no test ids, no value panel. `main.js` fetches the files named in the card's `data-example`, inserts the markup before the value panel, imports the module, and hands the same texts to the code view, so what Code shows is exactly what runs. The shell fills the value panel from the field's `change` event (for Preview + dialog, when the dialog closes): an `<img>` preview (values are data URLs) and, under **Raw value**, the value itself.

| Section | Variant | What it demonstrates |
| --- | --- | --- |
| **Default** | [1](../../docs/variants/01-inline-bottom-bar.md) | The README's Vanilla JS recipe: a native `<form>` with `required`; `change` updates the preview, and Submit reads the value with `FormData` (`reportValidity()` blocks an empty field). `labels` is set as a property. |
| **Headless with the page's own toolbar** | [4](../../docs/variants/04-headless-external-toolbar.md) | `actions="none"`; Undo / Redo / Start over buttons call `undo()`, `redo()`, `clear()` and are enabled from `dsf-history-change`. |
| **Custom styles** | — | Custom properties and `::part()` from the page stylesheet (`.fancy-signature` in [`examples/custom-styles.css`](src/examples/custom-styles.css)), plus a sheet passed through the `styles` property. |
| **Preview + dialog** | [5](../../docs/variants/05-preview-and-dialog.md) | A native `<dialog>` edits a copy: opening it sets the field's `value` to the saved one, **Save** copies the field's value back, **Cancel** discards it. |
| **Actions bar above, with pen options** | [2](../../docs/variants/02-top-bar-pen-options.md) | `actions="color width undo redo clear download"`, `actions-position="top"`, `pressure`, and `penColors` (a property only). |
| **Side rail, right to left** | [3](../../docs/variants/03-side-rail.md) | `actions-position="end"` with `dir="rtl"` (the rail moves to the left) and Hebrew `labels`. |

## Tests

- [`e2e/smoke.spec.ts`](e2e/smoke.spec.ts): draw, undo, draw and submit in the Default section; the headless toolbar; dialog Save / Cancel; value previews; custom styles; the top bar and RTL rail layouts.
- [`e2e/code-view.spec.ts`](e2e/code-view.spec.ts): **View code** on every card (one tab per example file, text equal to the file on disk), and `<dsf-demo-code>` in depth: `aria-expanded`, a drawn value kept, tab keyboard navigation, Copy (Chromium), long lines scrolling.
- [`e2e/shell.spec.ts`](e2e/shell.spec.ts): `<dsf-demo-shell>` in depth: the examples list, tabs, theme and phone menu.
