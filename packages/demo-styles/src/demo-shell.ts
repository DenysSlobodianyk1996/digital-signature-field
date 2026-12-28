// <dsf-demo-shell>: the page around a demo app's example cards (ADR-0013). Framework-free, light DOM.
//
//   <dsf-demo-shell framework="react" base="%BASE_URL%">
//     <div id="root"></div>   ← the app renders one .dsf-demo-card[data-recipe] per example here
//   </dsf-demo-shell>
//
// It adds the top bar, the examples list, the heading, the framework switch, the Example | API | Styling tabs
// and the footer. The URL hash picks the example (`#dialog`; none or an unknown one is the first example).
// Every card stays rendered and only the picked one is shown (by CSS, from `data-example`), so a drawn
// signature survives moving between examples and the shell needs nothing from the framework.
import { api, styling } from './api-data.generated.js';
import { examples, frameworks, type DemoExample } from './demo-catalog.js';
import { footerHtml, initTheme, remembered, topBarHtml } from './demo-chrome.js';
import { tabForKey } from './tab-keys.js';

const TABS = ['example', 'api', 'styling'] as const;
const API_REFERENCE = 'https://github.com/DenysSlobodianyk1996/digital-signature-field/blob/main/docs/api.md';

/** `html` comes from docs/api.md, escaped by scripts/api-data.mjs. */
const entry = ({ name, detail, html }: { name: string; detail: string; html: string }) => {
  const row = document.createElement('div');
  row.innerHTML = `<dt></dt><dd>${detail ? '<small></small>' : ''}<p>${html}</p></dd>`;
  row.querySelector('dt')!.textContent = name;
  if (detail) row.querySelector('small')!.textContent = detail;
  return row;
};

export class DsfDemoShell extends HTMLElement {
  #ready = false;
  #tab = 0;
  readonly #onHashChange = () => this.#show();
  readonly #onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.#toggleMenu(false)) this.querySelector<HTMLElement>('.dsf-demo-menu')!.focus();
  };

  connectedCallback(): void {
    if (!this.#ready) {
      this.#ready = true;
      this.#build();
    }
    addEventListener('hashchange', this.#onHashChange);
    addEventListener('keydown', this.#onKeyDown);
    this.#show();
  }

  disconnectedCallback(): void {
    removeEventListener('hashchange', this.#onHashChange);
    removeEventListener('keydown', this.#onKeyDown);
  }

  /** The demo's root URL. Not `location`: a deep link's path is below it. */
  get #base(): URL {
    return new URL(this.getAttribute('base') ?? './', document.baseURI);
  }

  /** The start page, one level up on the Pages site; a demo served at the root (local dev) has none. */
  get #home(): string | null {
    return this.#base.pathname === '/' ? null : new URL('../', this.#base).pathname;
  }

  get #example(): DemoExample {
    return examples.find(({ id }) => `#${id}` === location.hash) ?? examples[0];
  }

  #build(): void {
    const app = [...this.childNodes];
    const current = this.getAttribute('framework');
    const base = this.#base.pathname;
    const home = this.#home;
    this.innerHTML = `${topBarHtml(home, true)}
<div class="dsf-demo-layout">
  <div class="dsf-demo-sidenav" id="dsf-demo-sidenav">
    <nav aria-labelledby="dsf-demo-sidenav-title">
      <h2 id="dsf-demo-sidenav-title">Examples</h2>
      ${examples.map(({ id, title }) => `<a href="${base}#${id}">${title}</a>`).join('')}
    </nav>
  </div>
  <main class="dsf-demo-main">
    <div class="dsf-demo-title">
      <h1 tabindex="-1"></h1>
      <label>Framework
        <select${home ? '' : ' disabled title="Served on its own: the other demos are on the Pages site"'}>
          ${frameworks.map(({ id, name }) => `<option value="${id}"${id === current ? ' selected' : ''}>${name}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="dsf-demo-tabs" role="tablist" aria-label="Sections">
      <button type="button" role="tab" id="dsf-demo-tab-example" aria-controls="dsf-demo-panel-example">Example</button>
      <button type="button" role="tab" id="dsf-demo-tab-api" aria-controls="dsf-demo-panel-api">API</button>
      <button type="button" role="tab" id="dsf-demo-tab-styling" aria-controls="dsf-demo-panel-styling">Styling</button>
    </div>
    <div role="tabpanel" id="dsf-demo-panel-example" aria-labelledby="dsf-demo-tab-example"></div>
    <div role="tabpanel" id="dsf-demo-panel-api" aria-labelledby="dsf-demo-tab-api" class="dsf-demo-reference" hidden>
      <h2>Behind this example</h2>
      <p>The main properties, methods and events it uses. The <a href="${API_REFERENCE}">full API reference</a> has the rest.${
        current?.startsWith('angular')
          ? ' <code>&lt;dsf-signature&gt;</code> takes each property as an input of the same camelCase name; its value and outputs are under <code>@digital-signature-field/angular</code> there.'
          : ''
      }</p>
      <dl></dl>
    </div>
    <div role="tabpanel" id="dsf-demo-panel-styling" aria-labelledby="dsf-demo-tab-styling" class="dsf-demo-reference" hidden>
      <h2>Styling the field</h2>
      <p>The field keeps its styles in a shadow root. A page changes them from outside through these hooks.</p>
      <dl></dl>
    </div>
  </main>
</div>
${footerHtml()}`;
    this.querySelector('#dsf-demo-panel-example')!.append(...app);
    this.querySelector('#dsf-demo-panel-styling dl')!.append(...styling.map(entry));

    initTheme(this);
    if (current && home) remembered.set('framework', current);

    const select = this.querySelector('select')!;
    select.addEventListener('change', () => {
      const target = new URL(`../${select.value}/#${this.#example.id}`, this.#base);
      select.value = current ?? ''; // the page the back button restores is still this framework's
      location.href = target.href;
    });

    this.#tabs.forEach((tab, i) => tab.addEventListener('click', () => this.#selectTab(i)));
    this.querySelector('.dsf-demo-tabs')!.addEventListener('keydown', (e) => {
      const next = tabForKey((e as KeyboardEvent).key, this.#tab, TABS.length);
      if (next === null) return;
      e.preventDefault();
      this.#selectTab(next);
      this.#tabs[next].focus();
    });

    this.querySelector('.dsf-demo-menu')!.addEventListener('click', () => this.#toggleMenu());
    // Picking the example that is already open changes no hash, but still closes the list.
    this.querySelector('.dsf-demo-sidenav')!.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a') && this.#toggleMenu(false)) this.querySelector('h1')!.focus();
    });
  }

  get #tabs(): HTMLButtonElement[] {
    return [...this.querySelectorAll<HTMLButtonElement>('.dsf-demo-tabs [role="tab"]')];
  }

  /** Opens or closes the examples list on narrow screens. Returns whether it was open. */
  #toggleMenu(open?: boolean): boolean {
    const nav = this.querySelector('.dsf-demo-sidenav')!;
    const was = nav.classList.contains('open');
    const now = nav.classList.toggle('open', open ?? !was);
    this.querySelector('.dsf-demo-menu')!.setAttribute('aria-expanded', String(now));
    return was;
  }

  #selectTab(index: number): void {
    this.#tab = index;
    this.#tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    TABS.forEach((name, i) => (this.querySelector<HTMLElement>(`#dsf-demo-panel-${name}`)!.hidden = i !== index));
  }

  /** Shows the example the URL hash names. */
  #show(): void {
    const example = this.#example;
    if (this.dataset.example === example.id) return;
    const first = this.dataset.example === undefined;
    this.dataset.example = example.id;
    this.querySelector('h1')!.textContent = example.title;
    const framework = frameworks.find(({ id }) => id === this.getAttribute('framework'));
    document.title = [example.title, framework?.name, 'Signature Field'].filter(Boolean).join(' · ');
    for (const link of this.querySelectorAll<HTMLAnchorElement>('.dsf-demo-sidenav a')) {
      if (link.hash === `#${example.id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    this.querySelector('#dsf-demo-panel-api dl')!.replaceChildren(...example.api.map((key) => entry(api[key])));
    this.#selectTab(0);
    if (!first) scrollTo(0, 0);
  }
}

if (!customElements.get('dsf-demo-shell')) customElements.define('dsf-demo-shell', DsfDemoShell);

declare global {
  interface HTMLElementTagNameMap {
    'dsf-demo-shell': DsfDemoShell;
  }
}
