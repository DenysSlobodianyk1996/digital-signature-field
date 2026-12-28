// The start page and 404.html (apps/site): the theme button and, on the start page, the framework picker.
// The example cards open in the picked framework; the choice is shared with the switch on the example pages.
import { initTheme, remembered } from './demo-chrome.js';

initTheme(document);

const options = [...document.querySelectorAll<HTMLInputElement>('.dsf-demo-frameworks input')];

function pick(framework: string): void {
  for (const card of document.querySelectorAll<HTMLAnchorElement>('.dsf-demo-index a')) {
    card.setAttribute('href', `${framework}/${card.hash}`);
  }
}

if (options.length) {
  const last = options.find((option) => option.value === remembered.get('framework'));
  if (last) last.checked = true;
  for (const option of options) {
    option.addEventListener('change', () => {
      remembered.set('framework', option.value);
      pick(option.value);
    });
  }
  const sync = () => pick(options.find((option) => option.checked)!.value);
  sync();
  // Back to this page: the browser may restore another radio, or the reader switched framework meanwhile.
  addEventListener('pageshow', sync);
}
