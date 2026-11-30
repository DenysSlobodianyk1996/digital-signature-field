<script setup lang="ts">
import '@digital-signature-field/element';

const signature = defineModel<string | null>({ default: null });
</script>

<template>
  <digital-signature-field
    dir="rtl"
    actions="undo redo clear"
    actions-position="end"
    :labels.prop="{ undo: 'בטל', redo: 'בצע שוב', clear: 'נקה' }"
    :value="signature"
    @change="signature = $event.detail.value"
  />
</template>
