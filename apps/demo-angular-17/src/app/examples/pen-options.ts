import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { DsfSignature, type DsfSignatureValue } from '@digital-signature-field/angular';

/** The actions bar above the drawing area, with ink colours, pen widths and pressure. */
@Component({
  selector: 'app-pen-options-example',
  standalone: true,
  imports: [DsfSignature],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dsf-signature
      actions="color width undo redo clear download"
      actionsPosition="top"
      [penColors]="penColors"
      pressure
      [(value)]="value"
    />
  `,
})
export class PenOptionsExample {
  readonly value = model<DsfSignatureValue>(null);
  protected readonly penColors = ['#000', '#1a3fbf', '#b91c1c'];
}
