import '@digital-signature-field/element';
import type { DigitalSignatureFieldElement } from '@digital-signature-field/element';
import { useEffect, useRef } from 'react';
import './custom-styles.css';

/** An extra sheet adopted into the field's shadow root through the `styles` property. */
const FIELD_STYLES = `
  [part~="guide"] { border-top-style: solid; }
  [part~="action"] { text-transform: uppercase; letter-spacing: 0.04em; }
`;

export function CustomStyles({ onChange }: { onChange: (value: string | null) => void }) {
  const ref = useRef<DigitalSignatureFieldElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const handle = (e: Event) => onChange((e as CustomEvent).detail.value);
    el.addEventListener('change', handle);
    return () => el.removeEventListener('change', handle);
  }, [onChange]);

  return <digital-signature-field ref={ref} className="fancy-signature" styles={FIELD_STYLES} />;
}
