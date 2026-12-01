import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DsfSignature, DsfSignatureCva } from '@digital-signature-field/angular';

/** Reactive forms in CVA mode: `dsfCva` lets `formControlName` bind `<dsf-signature>` (Angular 17–21). */
@Component({
  selector: 'app-reactive-forms-example',
  standalone: true,
  imports: [DsfSignature, DsfSignatureCva, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="group">
      <dsf-signature dsfCva formControlName="signature" />
    </form>
  `,
})
export class ReactiveFormsExample {
  readonly group = new FormGroup({ signature: new FormControl<string | null>(null, Validators.required) });
}
