import '@digital-signature-field/element';
import type { DigitalSignatureFieldElement, HistoryState } from '@digital-signature-field/element';
import { useEffect, useRef, useState } from 'react';

/** `actions="none"` hides the built-in bar; this toolbar calls the element's methods instead. */
export function HeadlessToolbar({ onChange }: { onChange: (value: string | null) => void }) {
  const ref = useRef<DigitalSignatureFieldElement>(null);
  const [history, setHistory] = useState<HistoryState>({ canUndo: false, canRedo: false, empty: true });

  useEffect(() => {
    const el = ref.current!;
    const onHistory = (e: Event) => setHistory((e as CustomEvent<HistoryState>).detail);
    const onValue = (e: Event) => onChange((e as CustomEvent).detail.value);
    el.addEventListener('dsf-history-change', onHistory);
    el.addEventListener('change', onValue);
    return () => {
      el.removeEventListener('dsf-history-change', onHistory);
      el.removeEventListener('change', onValue);
    };
  }, [onChange]);

  return (
    <>
      <digital-signature-field ref={ref} actions="none" />
      <div className="dsf-demo-row" role="toolbar" aria-label="Signature">
        <button type="button" onClick={() => ref.current!.undo()} disabled={!history.canUndo}>
          Undo
        </button>
        <button type="button" onClick={() => ref.current!.redo()} disabled={!history.canRedo}>
          Redo
        </button>
        <button
          type="button"
          className="dsf-demo-btn--outlined"
          onClick={() => ref.current!.clear()}
          disabled={history.empty}
        >
          Start over
        </button>
      </div>
    </>
  );
}
