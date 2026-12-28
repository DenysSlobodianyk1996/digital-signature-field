import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Demo } from './recipes/Demo';
import '@digital-signature-field/demo-styles/demo-styles.css';
import '@digital-signature-field/demo-styles/demo-shell.js'; // registers <dsf-demo-shell>, the page around the cards
import '@digital-signature-field/demo-styles/demo-code.js'; // registers <dsf-demo-code>, the example viewer
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
