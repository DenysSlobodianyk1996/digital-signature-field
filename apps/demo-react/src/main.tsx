import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Demo } from './recipes/Demo';
import '@digital-signature-field/demo-styles/demo-styles.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
