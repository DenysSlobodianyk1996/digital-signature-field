import { ChangeDetectionStrategy, Component, model, signal } from '@angular/core';
import { DsfSignature, type DsfSignatureValue } from '@digital-signature-field/angular';
import type { HistoryState } from '@digital-signature-field/element';

/** `actions="none"`: the app's own toolbar calls the component's methods and follows `(historyChange)`. */
@Component({
  selector: 'app-headless-example',
  standalone: true,
  imports: [DsfSignature],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dsf-signature #sig actions="none" [(value)]="value" (historyChange)="history.set($event)" />
    <div class="dsf-demo-row" role="toolbar" aria-label="Signature">
      <button type="button" (click)="sig.undo()" [disabled]="!history().canUndo">Undo</button>
      <button type="button" (click)="sig.redo()" [disabled]="!history().canRedo">Redo</button>
      <button type="button" (click)="sig.clear()" class="dsf-demo-btn--outlined" [disabled]="history().empty">
        Start over
      </button>
    </div>
  `,
})
export class HeadlessExample {
  readonly value = model<DsfSignatureValue>(null);
  protected readonly history = signal<HistoryState>({ canUndo: false, canRedo: false, empty: true });
}
