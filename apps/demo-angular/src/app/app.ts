import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  effect,
  signal,
  viewChild,
} from '@angular/core';
import type { DsfSignatureValue } from '@digital-signature-field/angular';
import type { DemoCodeFile } from '@digital-signature-field/demo-styles/demo-code.js';
import { exampleSources } from './example-sources.generated';
import { CustomStylesExample } from './examples/custom-styles';
import { DialogExample } from './examples/dialog';
import { HeadlessExample } from './examples/headless';
import { PenOptionsExample } from './examples/pen-options';
import { ReactiveFormsExample } from './examples/reactive-forms';
import { SideRailExample } from './examples/side-rail';
import { SignalFormsExample } from './examples/signal-forms';
import { ValueView } from './value-view';

/** The files of one card's code view, in tab order, as they are in `src/app/examples/`. */
function sources(...names: string[]): DemoCodeFile[] {
  return names.map((name) => {
    const code = exampleSources[name];
    if (code === undefined) throw new Error(`no example source ${name}: run the example-sources target`);
    return { name, code };
  });
}

/**
 * Latest-Angular demo, one card per recipe in docs/variants/. Each card is a shell (heading, description, value
 * panel, test ids) around the recipe's example component in `examples/`, wrapped in `<dsf-demo-code>`, the
 * example viewer that shows those files.
 */
@Component({
  selector: 'app-root',
  imports: [
    ValueView,
    SignalFormsExample,
    ReactiveFormsExample,
    HeadlessExample,
    CustomStylesExample,
    DialogExample,
    PenOptionsExample,
    SideRailExample,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dsf-demo-card" data-recipe="default" data-testid="default">
      <dsf-demo-code [files]="files.default">
        <p slot="lead">The default layout, actions bar below the drawing area, bound to a required form control two ways.</p>
        <h2 slot="header">Default</h2>
        <div class="dsf-demo-cols">
          <div data-testid="signal-forms">
            <h3>Signal forms <code>[formField]</code></h3>
            <app-signal-forms-example #signalForms class="dsf-demo-example" />
            <p>
              Status:
              <span
                class="dsf-demo-chip"
                [class.dsf-demo-chip--valid]="signalForms.signatureForm.signature().valid()"
                [class.dsf-demo-chip--invalid]="!signalForms.signatureForm.signature().valid()"
                data-testid="status"
                >{{ signalForms.signatureForm.signature().valid() ? 'valid' : 'invalid' }}</span
              >
            </p>
            <app-value-view [value]="signalForms.signatureForm.signature().value()" />
          </div>

          <div data-testid="reactive-forms">
            <h3>Reactive forms <code>formControlName</code></h3>
            <app-reactive-forms-example class="dsf-demo-example" />
            <p>
              Status:
              <span
                class="dsf-demo-chip"
                [class.dsf-demo-chip--valid]="reactiveStatus() === 'valid'"
                [class.dsf-demo-chip--invalid]="reactiveStatus() === 'invalid'"
                data-testid="status"
                >{{ reactiveStatus() }}</span
              >
            </p>
            <app-value-view [value]="reactiveValue()" />
          </div>
        </div>
      </dsf-demo-code>
    </section>

    <section class="dsf-demo-card" data-recipe="headless" data-testid="headless">
      <dsf-demo-code [files]="files.headless">
        <p slot="lead">
          <code>actions="none"</code> hides the built-in bar. The buttons below call <code>undo()</code>,
          <code>redo()</code> and <code>clear()</code> on the component, and <code>(historyChange)</code> enables them.
        </p>
        <h2 slot="header">Headless with the app's own toolbar</h2>
        <app-headless-example class="dsf-demo-example" [(value)]="headlessValue" />
        <app-value-view [value]="headlessValue()" />
      </dsf-demo-code>
    </section>

    <section class="dsf-demo-card" data-recipe="custom-styles" data-testid="custom-styles">
      <dsf-demo-code [files]="files.customStyles">
        <p slot="lead">
          Custom properties and <code>::part()</code> in the component's stylesheet (<code>.fancy-signature</code>),
          plus an extra sheet through the <code>styles</code> input.
        </p>
        <h2 slot="header">Custom styles</h2>
        <app-custom-styles-example class="dsf-demo-example" [(value)]="styledValue" />
        <app-value-view [value]="styledValue()" />
      </dsf-demo-code>
    </section>

    <section class="dsf-demo-card" data-recipe="dialog" data-testid="dialog">
      <dsf-demo-code [files]="files.dialog">
        <p slot="lead">
          The form shows the value as an <code>&lt;img&gt;</code>. The dialog edits a copy: <b>Save</b> copies it
          into the form, <b>Cancel</b> discards it.
        </p>
        <h2 slot="header">Preview + dialog</h2>
        <app-value-view [value]="dialogValue()" />
        <app-dialog-example class="dsf-demo-example" [(value)]="dialogValue" />
      </dsf-demo-code>
    </section>

    <section class="dsf-demo-card" data-recipe="pen-options" data-testid="pen-options">
      <dsf-demo-code [files]="files.penOptions">
        <p slot="lead">
          <code>actions="color width undo redo clear download"</code>, <code>actionsPosition="top"</code>,
          <code>[penColors]</code> and <code>pressure</code>.
        </p>
        <h2 slot="header">Actions bar above, with pen options</h2>
        <app-pen-options-example class="dsf-demo-example" [(value)]="penOptionsValue" />
        <app-value-view [value]="penOptionsValue()" />
      </dsf-demo-code>
    </section>

    <section class="dsf-demo-card" data-recipe="side-rail" data-testid="side-rail">
      <dsf-demo-code [files]="files.sideRail">
        <p slot="lead">
          <code>actionsPosition="end"</code> with <code>dir="rtl"</code>: the rail moves to the left. Labels are
          translated through <code>[labels]</code>.
        </p>
        <h2 slot="header">Side rail, right to left</h2>
        <app-side-rail-example class="dsf-demo-example" [(value)]="sideRailValue" />
        <app-value-view [value]="sideRailValue()" />
      </dsf-demo-code>
    </section>
  `,
})
export class App {
  protected readonly files = {
    default: sources('signal-forms.ts', 'reactive-forms.ts'),
    headless: sources('headless.ts'),
    customStyles: sources('custom-styles.ts', 'custom-styles.css'),
    dialog: sources('dialog.ts'),
    penOptions: sources('pen-options.ts'),
    sideRail: sources('side-rail.ts'),
  };

  // The reactive form's control, mirrored into signals so the OnPush, zoneless view updates when it changes.
  private readonly reactiveForms = viewChild.required(ReactiveFormsExample);
  protected readonly reactiveValue = signal<string | null>(null);
  protected readonly reactiveStatus = signal<'valid' | 'invalid'>('invalid');

  protected readonly headlessValue = signal<DsfSignatureValue>(null);
  protected readonly styledValue = signal<DsfSignatureValue>(null);
  protected readonly dialogValue = signal<DsfSignatureValue>(null);
  protected readonly penOptionsValue = signal<DsfSignatureValue>(null);
  protected readonly sideRailValue = signal<DsfSignatureValue>(null);

  constructor() {
    effect((onCleanup) => {
      const control = this.reactiveForms().group.controls.signature;
      const subscription = control.events.subscribe(() => {
        this.reactiveValue.set(control.value);
        this.reactiveStatus.set(control.valid ? 'valid' : 'invalid');
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }
}
