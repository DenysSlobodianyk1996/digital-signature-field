import { ChangeDetectionStrategy, Component, ViewEncapsulation, model } from '@angular/core';
import { DsfSignature, type DsfSignatureValue } from '@digital-signature-field/angular';

/** Extra sheet adopted into the field's shadow root through the `styles` input. */
const FIELD_STYLES = `
  [part~="guide"] { border-top-style: solid; }
  [part~="action"] { text-transform: uppercase; letter-spacing: 0.04em; }
`;

/**
 * Custom properties and `::part()` in the component's stylesheet (`.fancy-signature`), plus an extra sheet
 * through the `styles` input. The `::part()` rules reach the element inside `<dsf-signature>`, so the
 * stylesheet is not view-encapsulated.
 */
@Component({
  selector: 'app-custom-styles-example',
  standalone: true,
  imports: [DsfSignature],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './custom-styles.css',
  template: `<dsf-signature class="fancy-signature" [styles]="fieldStyles" [(value)]="value" />`,
})
export class CustomStylesExample {
  readonly value = model<DsfSignatureValue>(null);
  protected readonly fieldStyles = FIELD_STYLES;
}
