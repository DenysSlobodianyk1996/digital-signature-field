# demo-angular

Latest-Angular demo of the `<dsf-signature>` wrapper (`@digital-signature-field/angular`). Zoneless and `OnPush`; forms bind the component directly, without the `dsfCva` directive.

Live: <https://denysslobodianyk1996.github.io/digital-signature-field/angular/>

## Run it

From the repository root:

```bash
pnpm install
pnpm nx build angular            # the wrapper; the demo links its dist folder
pnpm nx serve demo-angular       # ng serve
pnpm nx test demo-angular        # component tests (Vitest browser mode)
pnpm nx e2e demo-angular         # Playwright smoke tests against the production build (port 4310)
```

## What each section shows

The look comes from the shared demo stylesheet ([`packages/demo-styles`](../../packages/demo-styles)), first in the `styles` array of `angular.json`. [`src/index.html`](src/index.html) wraps the app in the shared `<dsf-demo-shell>` (top bar, examples list, tabs, footer); the app renders one card per example, the shell shows the one in the URL hash (`#dialog`), and [`src/styles.css`](src/styles.css) holds only this demo's own rules.

Each card is a shell in [`app.ts`](src/app/app.ts) (heading, description, value panel, status chips, test ids) around the recipe's own example component in [`src/app/examples/`](src/app/examples), which holds only what you would write in your app and exposes its value through a `model` (or the form binding). Every field shows its current value as an `<img>` preview (values are data URLs) and, under **Raw value**, the value itself ([`value-view.ts`](src/app/value-view.ts)).

**View code** on each card (`<dsf-demo-code>` from [`packages/demo-styles`](../../packages/demo-styles), imported in [`src/main.ts`](src/main.ts)) shows that card's example files, one tab per file. The Angular builders cannot import a `.ts` file both as code and as text, so [`tools/example-sources.mjs`](../../tools/example-sources.mjs) writes them into `src/app/example-sources.generated.ts` (git-ignored). The Nx `example-sources` target runs it before `build`, `serve` (which also watches the examples), `test` and `typecheck`.

| Section | Variant | What it demonstrates | Example files |
| --- | --- | --- | --- |
| **Default** | [1](../../docs/variants/01-inline-bottom-bar.md) | The same required field bound side by side with **signal forms** (`[formField]`) and **reactive forms** (`formControlName`), with each control's validity. | [`signal-forms.ts`](src/app/examples/signal-forms.ts), [`reactive-forms.ts`](src/app/examples/reactive-forms.ts) |
| **Headless with the app's own toolbar** | [4](../../docs/variants/04-headless-external-toolbar.md) | `actions="none"`; the app's Undo / Redo / Start over buttons call `undo()`, `redo()`, `clear()` on the component (`#sig`) and are enabled from `(historyChange)`. | [`headless.ts`](src/app/examples/headless.ts) |
| **Custom styles** | — | Custom properties on the host and `::part()` on the element inside it (`.fancy-signature` in the component's own, unencapsulated stylesheet), plus a sheet passed through the `[styles]` input. | [`custom-styles.ts`](src/app/examples/custom-styles.ts), [`custom-styles.css`](src/app/examples/custom-styles.css) |
| **Preview + dialog** | [5](../../docs/variants/05-preview-and-dialog.md) | The form shows an `<img>` preview; a native `<dialog>` edits a `draft` copy through `[(value)]`. **Save** copies the draft into the form state, **Cancel** discards it. With Angular Material, the same pattern uses `MatDialog`. | [`dialog.ts`](src/app/examples/dialog.ts) |
| **Actions bar above, with pen options** | [2](../../docs/variants/02-top-bar-pen-options.md) | `actions="color width undo redo clear download"`, `actionsPosition="top"`, `[penColors]` and `pressure`. | [`pen-options.ts`](src/app/examples/pen-options.ts) |
| **Side rail, right to left** | [3](../../docs/variants/03-side-rail.md) | `actionsPosition="end"` with `dir="rtl"` on the host (the rail moves to the left) and Hebrew `[labels]`. | [`side-rail.ts`](src/app/examples/side-rail.ts) |

## Tests

- [`src/*.spec.ts`](src): the wrapper's inputs, outputs, methods and form bindings.
- [`e2e/smoke.spec.ts`](e2e/smoke.spec.ts): drawing sets the signal-forms and reactive-forms values; the shared demo stylesheet loads and styles the page.
- [`e2e/recipes.spec.ts`](e2e/recipes.spec.ts): the headless toolbar, dialog Save / Cancel, value previews, custom styles, and the top bar and RTL rail layouts.
- [`e2e/code-view.spec.ts`](e2e/code-view.spec.ts): each card's code panel shows its example files exactly as on disk; a drawn value survives opening and closing it.
