<script setup lang="ts">
// The form keeps a small preview, and a native `<dialog>` holds the field.
// The dialog edits a `draft` copy: Save copies it into the model, Cancel discards it.
import '@digital-signature-field/element';
import { ref, useTemplateRef } from 'vue';

const signature = defineModel<string | null>({ default: null });
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const draft = ref<string | null>(null);

function open() {
  // `:value` loads the saved value (and a fresh history) into the dialog's field.
  draft.value = signature.value;
  dialog.value!.showModal();
}

function save() {
  signature.value = draft.value;
  dialog.value!.close();
}
</script>

<template>
  <img v-if="signature" :src="signature" alt="Signature preview" />
  <button type="button" @click="open">{{ signature ? 'Change signature' : 'Add signature' }}</button>

  <dialog ref="dialog" aria-labelledby="dialog-title">
    <h3 id="dialog-title">Sign here</h3>
    <digital-signature-field :value="draft" @change="draft = $event.detail.value" />
    <div class="dsf-demo-row dsf-demo-row--end">
      <button type="button" class="dsf-demo-btn--outlined" @click="dialog?.close()">Cancel</button>
      <button type="button" class="dsf-demo-btn--filled" @click="save">Save</button>
    </div>
  </dialog>
</template>
