import '@digital-signature-field/element';

// The page keeps the saved value; the dialog's field edits a copy.
const preview = document.querySelector('#signature-preview');
const openButton = document.querySelector('#dialog-open');
const dialog = document.querySelector('#dialog');
const sig = document.querySelector('#dialog-field');
let signature = null;

openButton.addEventListener('click', () => {
  sig.value = signature; // loads the saved value with a fresh history
  dialog.showModal();
});
document.querySelector('#dialog-cancel').addEventListener('click', () => dialog.close());
document.querySelector('#dialog-save').addEventListener('click', () => {
  signature = sig.value;
  preview.hidden = !signature;
  if (signature) preview.src = signature;
  else preview.removeAttribute('src');
  openButton.textContent = signature ? 'Change signature' : 'Add signature';
  dialog.close();
});
