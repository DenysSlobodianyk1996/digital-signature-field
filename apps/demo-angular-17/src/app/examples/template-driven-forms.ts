import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { DsfSignature, DsfSignatureCva } from '@digital-signature-field/angular';

/** Template-driven forms in CVA mode: `dsfCva` lets `ngModel` bind `<dsf-signature>` (Angular 17–21). */
@Component({
  selector: 'app-template-driven-forms-example',
  standalone: true,
  imports: [DsfSignature, DsfSignatureCva, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form>
      <dsf-signature dsfCva name="signature" required [(ngModel)]="signature" />
    </form>
  `,
})
export class TemplateDrivenFormsExample {
  signature: string | null = null;
  @ViewChild(NgModel, { static: true }) control!: NgModel;
}
