import '@digital-signature-field/element';

const sig = document.querySelector('#headless-field');
const undo = document.querySelector('#headless-undo');
const redo = document.querySelector('#headless-redo');
const clear = document.querySelector('#headless-clear');

undo.addEventListener('click', () => sig.undo());
redo.addEventListener('click', () => sig.redo());
clear.addEventListener('click', () => sig.clear());
sig.addEventListener('dsf-history-change', (e) => {
  undo.disabled = !e.detail.canUndo;
  redo.disabled = !e.detail.canRedo;
  clear.disabled = e.detail.empty;
});
