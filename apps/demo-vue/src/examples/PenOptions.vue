<script setup lang="ts">
import '@digital-signature-field/element';

const signature = defineModel<string | null>({ default: null });
</script>

<template>
  <digital-signature-field
    actions="color width undo redo clear download"
    actions-position="top"
    :penColors.prop="['#000', '#1a3fbf', '#b91c1c']"
    :pressure="true"
    :value="signature"
    @change="signature = $event.detail.value"
  />
</template>
