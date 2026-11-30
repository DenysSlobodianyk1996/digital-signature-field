import '@digital-signature-field/element'; // registers <digital-signature-field>

const form = document.querySelector('#consent');
const sig = form.querySelector('digital-signature-field');
const preview = document.querySelector('#consent-preview');
const submitted = document.querySelector('#consent-submitted');

sig.labels = { clear: 'Start over' };
sig.addEventListener('change', (e) => {
  preview.hidden = !e.detail.value;
  if (e.detail.value) preview.src = e.detail.value;
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return; // `required` blocks the submit while the field is empty
  submitted.textContent = String(new FormData(form).get('signature')); // "data:image/svg+xml;base64,…"
  submitted.hidden = false;
});
