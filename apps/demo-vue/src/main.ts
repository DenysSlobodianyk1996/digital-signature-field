import { createApp } from 'vue';
import DemoPage from './recipes/DemoPage.vue';
// The shared demo design (packages/demo-styles) first, then this demo's own rules.
import '@digital-signature-field/demo-styles/demo-styles.css';
import './styles.css';

createApp(DemoPage).mount('#app');
