import '@digital-signature-field/element';
import type { DigitalSignatureFieldElement } from '@digital-signature-field/element';
import { useEffect, useRef } from 'react';

export function PenOptions({ onChange }: { onChange: (value: string | null) => void }) {
  const ref = useRef<DigitalSignatureFieldElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const handle = (e: Event) => onChange((e as CustomEvent).detail.value);
    el.addEventListener('change', handle);
    return () => el.removeEventListener('change', handle);
  }, [onChange]);

  return (
    <digital-signature-field
      ref={ref}
      actions="color width undo redo clear download"
      actionsPosition="top"
      penColors={['#000', '#1a3fbf', '#b91c1c']}
      pressure
    />
  );
}
