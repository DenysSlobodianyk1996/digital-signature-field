import '@digital-signature-field/element';
import type { DigitalSignatureFieldElement } from '@digital-signature-field/element';
import { useId, useRef, useState } from 'react';

/**
 * The form keeps a small preview, and a native `<dialog>` holds the field. The dialog edits a copy:
 * Save copies the field's value into the form state, Cancel discards it.
 */
export function SignatureDialog({ onChange }: { onChange: (value: string | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<DigitalSignatureFieldElement>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const titleId = useId();

  function open() {
    field.current!.value = signature; // loads the saved value with a fresh history
    dialog.current!.showModal();
  }

  function save() {
    const value = field.current!.value as string | null;
    setSignature(value);
    onChange(value);
    dialog.current!.close();
  }

  return (
    <>
      {signature && <img src={signature} alt="Signature preview" />}
      <button type="button" onClick={open}>
        {signature ? 'Change signature' : 'Add signature'}
      </button>

      <dialog ref={dialog} aria-labelledby={titleId}>
        <h3 id={titleId}>Sign here</h3>
        <digital-signature-field ref={field} />
        <div className="dsf-demo-row dsf-demo-row--end">
          <button type="button" className="dsf-demo-btn--outlined" onClick={() => dialog.current!.close()}>
            Cancel
          </button>
          <button type="button" className="dsf-demo-btn--filled" onClick={save}>
            Save
          </button>
        </div>
      </dialog>
    </>
  );
}
