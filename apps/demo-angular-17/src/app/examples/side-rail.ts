import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { DsfSignature, type DsfSignatureValue } from '@digital-signature-field/angular';

/** The actions as a side rail (`actionsPosition="end"`), right to left, with translated `labels`. */
@Component({
  selector: 'app-side-rail-example',
  standalone: true,
  imports: [DsfSignature],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dsf-signature
      dir="rtl"
      actions="undo redo clear"
      actionsPosition="end"
      [labels]="hebrewLabels"
      [(value)]="value"
    />
  `,
})
export class SideRailExample {
  readonly value = model<DsfSignatureValue>(null);
  protected readonly hebrewLabels = { undo: 'בטל', redo: 'בצע שוב', clear: 'נקה' };
}
