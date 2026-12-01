import '@digital-signature-field/element';

// An extra sheet adopted into the field's shadow root through the `styles` property.
const sig = document.querySelector('#styled-field');
sig.styles = `
  [part~="guide"] { border-top-style: solid; }
  [part~="action"] { text-transform: uppercase; letter-spacing: 0.04em; }
`;
