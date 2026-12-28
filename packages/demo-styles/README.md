# demo-styles

**DSF Demo Design**: the look and the page shell of the demo site: the demo apps (Angular, Angular 17, React, Vue, plain HTML) and the GitHub Pages start page. Laid out like the Angular Material docs: white (or near-black) ground, thin outlines, one violet accent, light and dark. Written by hand with no UI library and no web fonts.

This README is the reference; ADR-0012 and ADR-0013 record the decisions.

Private Nx project `demo-styles`, never published. SCSS and TypeScript in [`src/`](src); `build` writes one `dist/demo-styles.css` (`sass`) and one ES module per `.ts` file (`tsc`):

```bash
pnpm nx build demo-styles
```

| source | what |
| --- | --- |
| [`demo-shell.ts`](src/demo-shell.ts) | `<dsf-demo-shell>`, the page around a demo's example cards |
| [`demo-code.ts`](src/demo-code.ts) | `<dsf-demo-code>`, the example viewer of a card |
| [`demo-catalog.ts`](src/demo-catalog.ts) | The frameworks and examples: ids, titles, summaries, card pictures, API rows |
| [`demo-chrome.ts`](src/demo-chrome.ts) | Top bar, footer and the light / dark theme, shared by the shell and the start page |
| [`demo-site.ts`](src/demo-site.ts) | The start page's framework picker |
| `api-data.generated.ts` | The API and Styling tabs, generated from [`docs/api.md`](../../docs/api.md) by [`scripts/api-data.mjs`](scripts/api-data.mjs) (git-ignored) |
| [`index.scss`](src/index.scss) | Tokens, field theme, base, one partial per component |

**Adding an example**: add it to `demo-catalog.ts` and `_examples.scss`, then a card with the same `data-recipe` to every demo app. The site's e2e tests open every example in every demo.

## Using it in an app

Apps load the **built files**, never the sources. Add `"@digital-signature-field/demo-styles": "workspace:*"` to the app's `dependencies` (so Nx `^build` builds it first), then:

| App | Stylesheet | Modules |
| --- | --- | --- |
| demo-html | `scripts/build.mjs` copies `dist/` next to `index.html`; `<link>` before `./styles.css` | `main.js` imports `./demo-shell.js` and `./demo-code.js` |
| demo-react, demo-vue | `import '@digital-signature-field/demo-styles/demo-styles.css'` in `main`, before `./styles.css` | `import '@digital-signature-field/demo-styles/demo-shell.js'` and `…/demo-code.js` |
| demo-angular, demo-angular-17 | first entry of `styles` in `angular.json` | the same imports in `main.ts`; `CUSTOM_ELEMENTS_SCHEMA` where a tag is used |
| site | `scripts/build-pages.mjs` copies `dist/` to the site root | the start page and `404.html` load `demo-site.js` |

Each app's own `src/styles.css` keeps only what is specific to that app (layout glue such as `[hidden]` or `#root`). The Custom styles recipe's `.fancy-signature` rules are not there: they are an example file of that card, `custom-styles.css` in each demo's examples directory, shown in its code view.

## The page shell: `<dsf-demo-shell>`

```html
<body class="dsf-demo-page">
  <dsf-demo-shell framework="react" base="%BASE_URL%">
    <div id="root"></div>
  </dsf-demo-shell>
</body>
```

It builds the page around its children: top bar, examples list, heading, framework switch, **Example | API | Styling** tabs and footer. Light DOM, styled by the stylesheet.

- `framework`: this demo's id in the catalog. `base`: the demo's root URL (default: the document's base URL). At `/` the demo is served on its own, so the switch is disabled and "Examples" links the README.
- The URL hash picks the example (`#dialog`); none or an unknown one shows the first. Every card stays rendered and only the picked one is displayed, so its state survives.
- The switch opens the same example in the other demo. The last framework and the theme are remembered in `localStorage`.
- Each page's `<head>` sets the remembered theme in a one-line inline script, before the first paint.

## The example viewer: `<dsf-demo-code>`

```html
<section class="dsf-demo-card" data-recipe="default" data-testid="default">
  <dsf-demo-code>
    <p slot="lead">One description sentence.</p>
    <h2 slot="header">Default</h2>
    <!-- the example, then the value panel -->
    <div class="dsf-demo-value">…</div>
  </dsf-demo-code>
</section>
```

- `files` (property): an ordered array of `{ name, code }`. One tab per file, labelled with the real file name, showing `code` as plain text (never HTML), no wrapping, no highlighting. Setting other files resets to the first tab.
- `open` (property, default `false`): whether the files are shown, above the example, which stays visible. The **View code** button toggles it (`aria-expanded`). The light-DOM children are slotted, never moved, so a framework keeps managing them.
- File tabs: `tablist` "Files" / `tab` / `tabpanel`, with ←/→ (wrapping), Home and End. **Copy** writes the active file to the clipboard and reads "Copied" for 1.5 s; without clipboard access it does nothing (the text stays selectable).
- Parts: `lead`, `viewer`, `bar`, `heading`, `code-toggle` (+ `pressed`), `code`, `code-bar`, `tabs`, `tab` (+ `selected`), `copy`, `panels`, `panel`, `pre`, `preview`.

Tests drive both through roles, as a user does: `getByRole('button', { name: 'View code' })`, `getByRole('tab')`, `getByRole('tabpanel').locator('code')` (Playwright pierces the open shadow root).

## Tokens

CSS custom properties on `:root`, listed with their values in [`_tokens.scss`](src/_tokens.scss). Colours are `light-dark()` pairs: they follow the system theme, or `data-theme="light|dark"` on the root.

| token | usage |
| --- | --- |
| `canvas`, `side` | Page ground; examples list and code panel. |
| `surface`, `surface-2` | The viewer and dialogs; tonal panels, title bars, inline code, hover. |
| `on-surface`, `muted` | Text; descriptions, labels, raw values. |
| `outline`, `outline-variant` | Control borders; hairlines and card outlines. |
| `primary` / `on-primary` | The one accent: filled buttons, links, active tab, focus ring. |
| `primary-container` / `on-primary-container` | Tonal buttons, the current example, the picked framework. |
| `success*`, `error*` | Valid and invalid chips, the field's `--dsf-invalid-color`. |
| `art`, `art-tint` | Start page pictures. |
| `well`, `guide`, `ink` | The drawing area. The same in both themes: the default ink is black, so its paper stays light. |

Spacing `space-1` to `space-8` (4 to 32px), radii `radius-s` 8, `radius-m` 12, `radius-l` 24 and `radius-full`, `bar-height` 64, `field-height` 200, `font-sans`, `font-mono`.

## Theming the signature field

[`_field-theme.scss`](src/_field-theme.scss) sets the element's `--dsf-*` custom properties once, on `:root`, and the element inherits them. `--dsf-border` and `--dsf-focus-ring` are `border` / `outline` shorthands, not colours. The theme is deliberately not a `digital-signature-field { … }` rule: that would beat values a recipe sets on an ancestor (in the Angular apps `.fancy-signature` sits on the `dsf-signature` host). The "Custom styles" recipe keeps its own look, which the e2e tests assert.

## Classes

All start with `dsf-demo-`. The shell and the start page write most of them; an app's cards use:

| class | what |
| --- | --- |
| `.dsf-demo-card` | One example, with `data-recipe` (its catalog id). |
| `.dsf-demo-cols` | Side-by-side variants (stack below about 600px). |
| `.dsf-demo-row` (`--end`) | A wrapping row of buttons and chips; `--end` aligns it to the end (dialog Cancel / Save). |
| `.dsf-demo-btn` (`--filled`, `--outlined`) | Pill button, tonal by default. Filled = the one primary action; outlined = quiet actions. The modifiers also work alone on a bare `button` in a card. |
| `.dsf-demo-chip` (`--primary`, `--valid`, `--invalid`) | Pill label, never clickable. |
| `.dsf-demo-value` | Tonal panel under a field: optional preview `img` and `details` "Raw value" > `output`. |

### Bare elements inside `.dsf-demo-card`

README recipe files (`App.tsx`, `SignatureInput.tsx`, `App.vue`) get **no** classes, so these are styled from outside:

- `form`: grid, `space-3` gap. `form > button`, `form > img` and `> button` hug the start.
- `button`: tonal pill; a `button` in a `form` that submits (no `type="button"`/`"reset"`) is filled. These defaults have zero specificity (`:where()`), so `.dsf-demo-btn--*` and app rules always win.
- `form > img`: preview, ≤200px on `well`, `radius-s`.
- `output`: mono 12/17, `muted`, wraps anywhere, scrolls past 8em; `form > output` (the submitted value) is a tonal panel.
- `details` / `summary`: "Raw value" toggle, `muted` 500.
- `dialog`: `surface`, `radius-l`, `space-6` padding, grid when open, dimmed backdrop. `h3` is the title size.
- `code`, `h2`, `h3`.

`[hidden] { display: none !important }` is not part of the library: apps that toggle `hidden` on these elements keep it in their own `styles.css` (bare `output` gets `display: block` here).

## Usage rules

- Copy is short, technical and literal; name the property, attribute or event in `code`. Sentence-case headings; buttons are verbs. One description sentence per card. No marketing voice, no emoji.
- One accent: `primary` marks the one thing to do and where you are. Everything else is neutral. States are chips.
- Outlines, not shadows, separate surfaces.
