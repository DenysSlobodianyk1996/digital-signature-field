import { createApp } from 'vue';
import DemoPage from './recipes/DemoPage.vue';
// The shared demo design (packages/demo-styles) first, then this demo's own rules.
import '@digital-signature-field/demo-styles/demo-styles.css';
import './styles.css';
// The page shell and the example viewer, from the same package.
import '@digital-signature-field/demo-styles/demo-shell.js';
import '@digital-signature-field/demo-styles/demo-code.js';

createApp(DemoPage).mount('#app');
