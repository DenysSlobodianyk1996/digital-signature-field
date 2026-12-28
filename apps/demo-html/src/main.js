// The cards, a plain ES module with no bundler. Each recipe card names its example files in
// `data-example` (src/examples/); this script fetches them, inserts the markup into the card, imports the
// module, and gives the same fetched texts to the card's <dsf-demo-code> (the example viewer), so
// each example exists once. The shell also fills the card's value panel from the example's value.
// URLs are relative: the page works under any base path.
import '@digital-signature-field/element'; // registers <digital-signature-field> (import map in index.html)
import './demo-shell.js'; // registers <dsf-demo-shell>, the page around the cards (packages/demo-styles)
import './demo-code.js'; // registers <dsf-demo-code>, the example viewer

/** Shows a value in a card's value panel: the `<img>` preview, if it has one (values are data URLs), and the raw text. */
function showValue(panel, value) {
  const img = panel.querySelector('img');
  if (img) {
    img.hidden = !value;
    if (value) img.src = value;
    else img.removeAttribute('src');
  }
  panel.querySelector('output').textContent = value ?? 'null';
}

/** Fetches one example file as text. */
async function fetchExample(name) {
  const response = await fetch(`./examples/${name}`);
  if (!response.ok) throw new Error(`examples/${name}: ${response.status}`);
  return { name, code: await response.text() };
}

/** Loads a card's example into it and its code view. */
async function loadExample(view) {
  const files = await Promise.all(view.dataset.example.split(' ').map(fetchExample));
  const panel = view.querySelector('.dsf-demo-value');
  for (const file of files) {
    if (file.name.endsWith('.html')) panel.insertAdjacentHTML('beforebegin', file.code);
  }
  for (const file of files) {
    if (file.name.endsWith('.js')) await import(`./examples/${file.name}`);
  }
  view.files = files;

  const dialog = view.querySelector('dialog');
  if (dialog) {
    // Preview + dialog: the page keeps the saved value, shown by the example's own preview.
    const saved = view.querySelector('#signature-preview');
    dialog.addEventListener('close', () => showValue(panel, saved.hidden ? null : saved.getAttribute('src')));
  } else {
    view.addEventListener('change', (e) => {
      if (e.target.localName === 'digital-signature-field') showValue(panel, e.detail.value);
    });
  }
}

/** Shows in the card itself that its example could not be loaded, instead of leaving the card blank. */
function showLoadError(view, error) {
  const message = document.createElement('p');
  message.className = 'dsf-demo-load-error';
  message.setAttribute('role', 'alert');
  message.textContent = `Could not load this example (${view.dataset.example}): ${error.message}`;
  view.querySelector('.dsf-demo-value').before(message);
  console.error(error);
}

// Each card loads on its own: one failing example leaves the other cards working.
await Promise.all(
  [...document.querySelectorAll('dsf-demo-code[data-example]')].map((view) =>
    loadExample(view).catch((error) => showLoadError(view, error)),
  ),
);
