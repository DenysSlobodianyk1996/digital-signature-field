import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsfSignature } from '@digital-signature-field/angular';

/** Signal forms: `[formField]` binds `<dsf-signature>` directly, no extra directive. */
@Component({
  selector: 'app-signal-forms-example',
  imports: [DsfSignature, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<dsf-signature [formField]="signatureForm.signature" />`,
})
export class SignalFormsExample {
  readonly model = signal<{ signature: string | null }>({ signature: null });
  readonly signatureForm = form(this.model, (path) => {
    required(path.signature);
  });
}
