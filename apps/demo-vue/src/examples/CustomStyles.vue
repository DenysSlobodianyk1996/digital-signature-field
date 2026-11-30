<script setup lang="ts">
import '@digital-signature-field/element';
import './custom-styles.css';

const signature = defineModel<string | null>({ default: null });

/** An extra sheet adopted into the field's shadow root through the `styles` property. */
const FIELD_STYLES = `
  [part~="guide"] { border-top-style: solid; }
  [part~="action"] { text-transform: uppercase; letter-spacing: 0.04em; }
`;
</script>

<template>
  <digital-signature-field
    class="fancy-signature"
    :styles.prop="FIELD_STYLES"
    :value="signature"
    @change="signature = $event.detail.value"
  />
</template>
