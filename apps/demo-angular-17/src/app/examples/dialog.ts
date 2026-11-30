import { ChangeDetectionStrategy, Component, type ElementRef, model, signal, viewChild } from '@angular/core';
import { DsfSignature, type DsfSignatureValue } from '@digital-signature-field/angular';

/**
 * Preview + dialog: a native `<dialog>` holds the field and edits a `draft` copy of `value`.
 * Save copies the draft into `value`, Cancel discards it.
 * (With Angular Material, open a `MatDialog` with the value as `data` and close it with the draft.)
 */
@Component({
  selector: 'app-dialog-example',
  standalone: true,
  imports: [DsfSignature],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="open()">{{ value() ? 'Change signature' : 'Add signature' }}</button>

    <dialog #dialog aria-labelledby="ng17-dialog-title">
      <h3 id="ng17-dialog-title">Sign here</h3>
      <dsf-signature [(value)]="draft" />
      <div class="dsf-demo-row dsf-demo-row--end">
        <button type="button" class="dsf-demo-btn--outlined" (click)="dialog.close()">Cancel</button>
        <button type="button" class="dsf-demo-btn--filled" (click)="save()">Save</button>
      </div>
    </dialog>
  `,
})
export class DialogExample {
  readonly value = model<DsfSignatureValue>(null);
  protected readonly draft = signal<DsfSignatureValue>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected open(): void {
    // `[(value)]` loads the saved value (and a fresh history) into the dialog's field.
    this.draft.set(this.value());
    this.dialog().nativeElement.showModal();
  }

  protected save(): void {
    this.value.set(this.draft());
    this.dialog().nativeElement.close();
  }
}
