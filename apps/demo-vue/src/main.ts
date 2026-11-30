import { createApp } from 'vue';
import DemoPage from './recipes/DemoPage.vue';
// The shared demo design (packages/demo-styles) first, then this demo's own rules.
import '@digital-signature-field/demo-styles/demo-styles.css';
import './styles.css';
// The Preview | Code toggle of every recipe card, from the same package (registers <dsf-demo-code>).
import '@digital-signature-field/demo-styles/demo-code.js';

createApp(DemoPage).mount('#app');
