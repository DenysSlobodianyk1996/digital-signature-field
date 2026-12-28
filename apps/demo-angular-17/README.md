# demo-angular-17

Angular 17 demo of the `<dsf-signature>` wrapper (`@digital-signature-field/angular`), the oldest Angular the wrapper supports. Angular 17–21 bind forms through the opt-in **CVA mode** (`dsfCva`).

Live: <https://denysslobodianyk1996.github.io/digital-signature-field/angular-17/>

The page shell, cards and field theme come from the shared demo stylesheet ([`packages/demo-styles`](../../packages/demo-styles)), the first entry of `styles` in `angular.json`; `src/styles.css` holds only this demo's own rules. The app bar and footer are static in `src/index.html`, the app renders `main`.

## Run it

From the repository root:

```bash
pnpm install
pnpm nx build angular              # the wrapper; the demo links its dist folder
pnpm nx serve demo-angular-17      # ng serve
pnpm nx test demo-angular-17       # component tests (Karma + Jasmine on Playwright's Chromium)
pnpm nx e2e demo-angular-17        # Playwright smoke tests against the production build (port 4317)
```

## What each section shows

Each card is a shell in [`app.component.ts`](src/app/app.component.ts) (heading, description, value panel, status chips, test ids) around the recipe's own standalone example component in [`src/app/examples/`](src/app/examples), which holds only what you would write in an Angular 17 app and exposes its value through a `model` (or the form binding). Every field shows its current value as an `<img>` preview (values are data URLs) and, under **Raw value**, the value itself ([`value-view.component.ts`](src/app/value-view.component.ts)).

**View code** on each card (`<dsf-demo-code>` from [`packages/demo-styles`](../../packages/demo-styles), imported in [`src/main.ts`](src/main.ts)) shows that card's example files, one tab per file. The Angular builders cannot import a `.ts` file both as code and as text, so [`tools/example-sources.mjs`](../../tools/example-sources.mjs) writes them into `src/app/example-sources.generated.ts` (git-ignored). The Nx `example-sources` target runs it before `build`, `serve` (which also watches the examples), `test` (Karma) and `typecheck`.

| Section | Variant | What it demonstrates | Example files |
| --- | --- | --- | --- |
| **Default** | [1](../../docs/variants/01-inline-bottom-bar.md) | The same required field bound in **CVA mode** side by side with **reactive forms** (`dsfCva formControlName`) and **template-driven forms** (`dsfCva ngModel`), with each control's validity. | [`reactive-forms.ts`](src/app/examples/reactive-forms.ts), [`template-driven-forms.ts`](src/app/examples/template-driven-forms.ts) |
| **Headless with the app's own toolbar** | [4](../../docs/variants/04-headless-external-toolbar.md) | `actions="none"`; the app's Undo / Redo / Start over buttons call `undo()`, `redo()`, `clear()` on the component (`#sig`) and are enabled from `(historyChange)`. | [`headless.ts`](src/app/examples/headless.ts) |
| **Custom styles** | — | Custom properties on the host and `::part()` on the element inside it (`.fancy-signature` in the component's own, unencapsulated stylesheet), plus a sheet passed through the `[styles]` input. | [`custom-styles.ts`](src/app/examples/custom-styles.ts), [`custom-styles.css`](src/app/examples/custom-styles.css) |
| **Preview + dialog** | [5](../../docs/variants/05-preview-and-dialog.md) | The form shows an `<img>` preview; a native `<dialog>` edits a `draft` copy through `[(value)]`. **Save** copies the draft into the form state, **Cancel** discards it. With Angular Material, the same pattern uses `MatDialog`. | [`dialog.ts`](src/app/examples/dialog.ts) |
| **Actions bar above, with pen options** | [2](../../docs/variants/02-top-bar-pen-options.md) | `actions="color width undo redo clear download"`, `actionsPosition="top"`, `[penColors]` and `pressure`. | [`pen-options.ts`](src/app/examples/pen-options.ts) |
| **Side rail, right to left** | [3](../../docs/variants/03-side-rail.md) | `actionsPosition="end"` with `dir="rtl"` on the host (the rail moves to the left) and Hebrew `[labels]`. | [`side-rail.ts`](src/app/examples/side-rail.ts) |

The production build warns that some `::part()` rules of the shared stylesheet are skipped: that is Angular 17's critical-CSS inliner, which cannot parse pseudo-elements. The rules still ship in the full stylesheet (the e2e tests check they apply).

## Tests

- [`src/*.spec.ts`](src): the wrapper in CVA mode.
- [`e2e/smoke.spec.ts`](e2e/smoke.spec.ts): drawing sets the reactive-forms and template-driven-forms values; the shared demo design styles the shell and themes the fields.
- [`e2e/recipes.spec.ts`](e2e/recipes.spec.ts): the headless toolbar, dialog Save / Cancel, value previews, custom styles, and the top bar and RTL rail layouts.
- [`e2e/code-view.spec.ts`](e2e/code-view.spec.ts): each card's code panel shows its example files exactly as on disk; a drawn value survives opening and closing it.
