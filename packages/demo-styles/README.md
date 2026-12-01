# demo-styles

**DSF Demo Design · Ink**: the look of the demo apps (Angular, Angular 17, React, Vue, plain HTML) and the GitHub Pages index that links them. One theme, Ink: a mid-tone grey canvas, soft off-white cards, near-monochrome greys and one violet accent. Material 3 in spirit (app bar, tonal surfaces, pill buttons, chips, one elevation level), written by hand with no UI library and no web fonts.

The design reference is the [Design System artifact](https://claude.ai/artifact/3ajM4wBAPyRiv7viBm8Yfk) (private). This README mirrors it and is the in-repo, public reference; ADR-0012 records the decision.

Private Nx project `demo-styles`, never published. SCSS source in [`src/`](src) (tokens, field theme, base, one partial per component), built with `sass` into one `dist/demo-styles.css`:

```bash
pnpm nx build demo-styles   # packages/demo-styles/dist/demo-styles.css
```

## Using it in an app

Apps load the **built CSS**, never the SCSS. Add `"@digital-signature-field/demo-styles": "workspace:*"` to the app's `dependencies` (so Nx `^build` builds it first), then:

| App | How it loads `dist/demo-styles.css` |
| --- | --- |
| demo-html | `scripts/build.mjs` copies it next to `index.html`; `<link rel="stylesheet" href="./demo-styles.css">` before `./styles.css` |
| demo-react, demo-vue | `import '@digital-signature-field/demo-styles/demo-styles.css'` in `main`, before `./styles.css` |
| demo-angular, demo-angular-17 | first entry of `styles` in `angular.json` |
| site | `scripts/build-pages.mjs` copies it to the site root; pages link it with a base-relative URL |

Each app's own `src/styles.css` keeps only what is specific to that app (layout glue such as `[hidden]` or `#root`). The Custom styles recipe's `.fancy-signature` rules are not there: they are an example file of that card, `custom-styles.css` in each demo's examples directory, shown in its code view.

## The code view: `<dsf-demo-code>`

The one piece of demo chrome that is JavaScript, not CSS: the **Preview | Code** toggle of a recipe card. A framework-free custom element in [`src/demo-code.ts`](src/demo-code.ts), compiled by the same `build` (with `tsc`) to `dist/demo-code.js` and `dist/demo-code.d.ts`, next to `demo-styles.css`. Its look is in [`components/_demo-code.scss`](src/components/_demo-code.scss), through `::part()`, with the Ink tokens.

**Loading it.** The module registers `<dsf-demo-code>` when imported (once; importing it twice is harmless):

| App | How it loads `dist/demo-code.js` |
| --- | --- |
| demo-html | `scripts/build.mjs` copies it next to `index.html`; `main.js` does `import './demo-code.js'` |
| bundled apps (React, Vue, Angular) | `import '@digital-signature-field/demo-styles/demo-code.js'` (types included); Angular also needs `CUSTOM_ELEMENTS_SCHEMA` where the tag is used |

**Wrapping a card.** Put it inside the card and move the card's content into it: the heading and description go in the `header` slot (they stay visible in both modes, with the toggle next to them), everything else is the preview.

```html
<section class="dsf-demo-card" data-testid="default">
  <dsf-demo-code>
    <h2 slot="header">Default</h2>
    <p slot="header">One description sentence.</p>
    <!-- the example, then the value panel: the preview -->
    <div class="dsf-demo-value">…</div>
  </dsf-demo-code>
</section>
```

**Contract.**

- `files` (property): an ordered array of `{ name, code }`. One tab per file, labelled with `name` (the real file name), showing `code` as plain text (never HTML) in a horizontally scrolling `<pre><code>`, no wrapping, no highlighting. Set it whenever the texts are available; it resets to the first tab. A single file still gets its tab.
- `mode` (property): `'preview'` (default) or `'code'`; the toggle sets it. Code mode **hides** the preview (the default slot), never removes it, so live state (a drawn signature, a form's value) survives the round trip. The light-DOM children are slotted, never moved, so a framework keeps managing them.
- Toggle: two buttons, **Preview** and **Code**, in a `group` named "View", with `aria-pressed`. File tabs: `tablist` "Files" / `tab` (`aria-selected`, roving `tabindex`) / `tabpanel`, with ←/→ (wrapping), Home and End. **Copy** writes the active file to the clipboard (Clipboard API) and reads "Copied" for 1.5 s; without clipboard access it does nothing (the text stays selectable).
- Parts: `header`, `heading`, `toggle`, `toggle-button` (+ `pressed`), `preview`, `code`, `code-bar`, `tabs`, `tab` (+ `selected`), `copy`, `panels`, `panel`, `pre`.

Tests drive it through roles, as a user does: `getByRole('group', { name: 'View' }).getByRole('button', { name: 'Code', exact: true })`, `getByRole('tab')`, `getByRole('tabpanel').locator('code')` (Playwright pierces the open shadow root).

## Tokens

All tokens are CSS custom properties on `:root` (`var(--canvas)`, …), so a second theme can redefine them later.

### Colour

| token | value | usage |
| --- | --- | --- |
| `canvas` | `#8e8e95` | Page background behind the cards (mid tone). Text on it uses `on-canvas`. |
| `on-canvas` | `#15161b` | Intro line and footer links directly on canvas. |
| `bar` | `#26262c` | Top app bar background. |
| `on-bar` | `#f1f0f6` | Title, back link and links on the bar. |
| `surface` | `#e8e8eb` | Recipe cards and the demos index cards. |
| `surface-2` | `#dadade` | Tonal panels in a card: value panel, inline code, neutral chips. |
| `well` | `#f5f5f7` | Signature drawing area. Never pure white. |
| `on-surface` | `#1b1b1f` | Headings and body text on `surface`, `surface-2`, `well`. |
| `muted` | `#4c4c55` | Descriptions, labels, raw values. |
| `outline` | `#7c7c86` | Control borders: outlined buttons, field border. |
| `outline-variant` | `#b4b4bc` | Decorative hairlines, the field's baseline guide. Never the only edge of a control. |
| `primary` | `#6446d2` | The one accent: filled buttons, links, field action buttons, focus ring. |
| `on-primary` | `#ffffff` | Text on `primary`. |
| `primary-container` | `#dcd3fb` | Tonal buttons, framework chip, field action hover. |
| `on-primary-container` | `#2a1a6e` | Text on `primary-container`. |
| `success` / `success-container` | `#2f6b3c` / `#cde8d1` | Valid chip. |
| `error` / `error-container` | `#a3242c` / `#f6d4d4` | Invalid chip, the field's `--dsf-invalid-color`. |

### Type, spacing, shape

- **Fonts:** `font-sans` = `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; `font-mono` = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`. No downloads.
- **Scale:** title 18/24 600 · headline 20/28 600 · intro 16/24 · body 15/22 · label 14/20 500 · overline 13/18 600 (uppercase, 0.6px) · code 13/20 mono · value 12/17 mono.
- **Spacing:** `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-5` 20 · `space-6` 24 · `space-8` 32 (px).
- **Radius:** `radius-s` 8 · `radius-m` 12 (field, value panel) · `radius-l` 20 (cards, dialogs) · `radius-full` 999 (buttons, chips).
- **Shadow:** `elevation-1`, on cards and the app bar only.
- **Layout:** `content-width` 960px, `field-height` 180px.

## Theming the signature field

The stylesheet sets the element's custom properties once, on `:root`, and the element inherits them:

| element property | value |
| --- | --- |
| `--dsf-area-bg` | `well` |
| `--dsf-border` | `1px solid` `outline` |
| `--dsf-radius` | `radius-m` |
| `--dsf-guide-color` | `outline-variant` |
| `--dsf-button-color` | `primary` |
| `--dsf-button-bg` | `transparent` |
| `--dsf-button-hover-bg` | `primary-container` |
| `--dsf-focus-ring` | `2px solid` `primary` |
| `--dsf-invalid-color` | `error` |
| `--dsf-height` | `field-height` |

`--dsf-border` and `--dsf-focus-ring` are `border` / `outline` shorthands, not colours. The theme is deliberately not a `digital-signature-field { … }` rule: that would beat values a recipe sets on an ancestor (in the Angular apps `.fancy-signature` sits on the `dsf-signature` host). The "Custom styles" recipe (`.fancy-signature`) keeps its own look, which the e2e tests assert (12px radius, 999px action buttons, uppercase actions).

## Components

All classes start with `dsf-demo-`. Each app writes the shell itself; there are no shared components.

```html
<body class="dsf-demo-page">
  <header class="dsf-demo-appbar">
    <a href="…"><span aria-hidden="true">←</span> All demos</a>
    <script>/* the back-link script: must directly follow the link */</script>
    <h1>digital-signature-field · HTML</h1>
    <span class="dsf-demo-chip dsf-demo-chip--primary">HTML</span>
    <span class="dsf-demo-spacer"></span>
    <a href="https://github.com/DenysSlobodianyk1996/digital-signature-field">GitHub</a>
  </header>
  <main class="dsf-demo-main">
    <p class="dsf-demo-intro">One sentence.</p>
    <section class="dsf-demo-card" data-testid="default">
      <h2>Default</h2>
      <p>One description sentence, with <code>attributes</code>.</p>
      <!-- the recipe: field, form, buttons -->
      <div class="dsf-demo-value">
        <img alt="Signature preview" />
        <details><summary>Raw value</summary><output>null</output></details>
      </div>
    </section>
  </main>
  <footer class="dsf-demo-footer"><a href="…">GitHub</a> <a href="…">npm · element</a></footer>
</body>
```

| class | what |
| --- | --- |
| `.dsf-demo-page` | On `body`: canvas background, system font, 15/22 body text. |
| `.dsf-demo-appbar` | Sticky top bar (`bar` / `on-bar`, `elevation-1`): back link, `h1`, framework chip, `.dsf-demo-spacer`, GitHub link. Wraps on narrow screens. |
| `.dsf-demo-main` | The centred 960px column, `space-5` between cards. |
| `.dsf-demo-intro` | The one intro line on canvas. |
| `.dsf-demo-card` | One recipe: `h2`, one `> p` description (`muted`), then the demo. `surface`, `radius-l`, `space-6` padding. |
| `.dsf-demo-cols` / `.dsf-demo-overline` | Side-by-side variants (stack below about 600px) and their uppercase column labels. |
| `.dsf-demo-row` (`--end`) | A wrapping row of buttons and chips; `--end` aligns it to the end (dialog Cancel / Save). |
| `.dsf-demo-btn` (`--filled`, `--outlined`) | Pill button, tonal by default. Filled = the one primary action; outlined = quiet actions (Disable, Start over, Cancel). The modifiers also work alone on a bare `button` in a card. |
| `.dsf-demo-chip` (`--primary`, `--valid`, `--invalid`) | 26px pill label, never clickable. Neutral = untouched / required. |
| `.dsf-demo-value` | Tonal panel under a field: optional preview `img` (≤200px on `well`) and `details` "Raw value" > `output` (mono 12px, wraps anywhere). |
| `.dsf-demo-footer` | GitHub and npm links on canvas. |
| `.dsf-demo-index` | Pages landing: grid of demo cards, `a` > `strong` (name) + `span aria-hidden="true"` (description), so each link's name is just the framework. |

### Bare elements inside `.dsf-demo-card`

README recipe files (`App.tsx`, `SignatureInput.tsx`, `App.vue`) get **no** classes, so these are styled from outside:

- `form`: grid, `space-3` gap. `form > button`, `form > img` and `> button` hug the start.
- `button`: tonal pill; a `button` in a `form` that submits (no `type="button"`/`"reset"`) is filled. These defaults have zero specificity (`:where()`), so `.dsf-demo-btn--*` and app rules always win.
- `form > img`: preview, ≤200px on `well`, `radius-s`.
- `output`: mono 12/17, `muted`, wraps anywhere, scrolls past 8em; `form > output` (the submitted value) is a tonal panel.
- `details` / `summary`: "Raw value" toggle, `muted` 500.
- `dialog`: `surface`, `radius-l`, `space-6` padding, grid when open, dimmed backdrop. `h3` is the title size.
- `code`, `a`, `h2`, `h3`.

`[hidden] { display: none !important }` is not part of the library: apps that toggle `hidden` on these elements keep it in their own `styles.css` (bare `output` gets `display: block` here).

## Usage rules

- Copy is short, technical and literal; name the property, attribute or event in `code`. Sentence-case headings; buttons are verbs. One intro sentence per page, one description sentence per card. No marketing voice, no emoji.
- The `h1` reads `digital-signature-field · <Framework>` exactly. Tests depend on it.
- Canvas, then cards: readable text only on `surface`, `surface-2` or `well`. On canvas only the intro and the footer.
- One accent: `primary` marks the one thing to do. Everything else is grey. States are chips.
- The drawing area is the brightest thing on the page.
- Shapes: cards `radius-l`, panels and the field `radius-m`, buttons and chips `radius-full`. One shadow level.
- No icons of its own: only the element's built-in action icons, and the text arrow "← All demos".
