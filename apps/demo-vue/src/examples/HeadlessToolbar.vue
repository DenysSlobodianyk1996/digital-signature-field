<script setup lang="ts">
// `actions="none"` hides the built-in bar; the app's own toolbar follows `dsf-history-change`.
import '@digital-signature-field/element';
import type { DigitalSignatureFieldElement, HistoryState } from '@digital-signature-field/element';
import { ref, useTemplateRef } from 'vue';

const signature = defineModel<string | null>({ default: null });
const sig = useTemplateRef<DigitalSignatureFieldElement>('sig');
const history = ref<HistoryState>({ canUndo: false, canRedo: false, empty: true });
</script>

<template>
  <digital-signature-field
    ref="sig"
    actions="none"
    :value="signature"
    @change="signature = $event.detail.value"
    @dsf-history-change="history = $event.detail"
  />
  <div class="dsf-demo-row" role="toolbar" aria-label="Signature">
    <button type="button" :disabled="!history.canUndo" @click="sig?.undo()">Undo</button>
    <button type="button" :disabled="!history.canRedo" @click="sig?.redo()">Redo</button>
    <button type="button" class="dsf-demo-btn--outlined" :disabled="history.empty" @click="sig?.clear()">
      Start over
    </button>
  </div>
</template>
