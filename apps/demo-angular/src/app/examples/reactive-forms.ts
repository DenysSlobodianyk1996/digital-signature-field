import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DsfSignature } from '@digital-signature-field/angular';

/** Reactive forms: `formControlName` binds `<dsf-signature>` directly, no extra directive. */
@Component({
  selector: 'app-reactive-forms-example',
  imports: [DsfSignature, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="group">
      <dsf-signature formControlName="signature" />
    </form>
  `,
})
export class ReactiveFormsExample {
  readonly group = new FormGroup({ signature: new FormControl<string | null>(null, Validators.required) });
}
