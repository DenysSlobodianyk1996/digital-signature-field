// <dsf-demo-code>: the Preview | Code toggle of a demo recipe card (spec #30, ADR-0012). Framework-free.
//
//   <section class="dsf-demo-card">
//     <dsf-demo-code>
//       <h2 slot="header">Default</h2>
//       <p slot="header">One description sentence.</p>
//       …the card body: the example and its value panel (the "preview")…
//     </dsf-demo-code>
//   </section>
//
//   card.querySelector('dsf-demo-code').files = [{ name: 'default.html', code: '…' }, …];
//
// The light-DOM children stay where the page (or its framework) put them: they are slotted, never moved,
// and Code mode only hides them, so live state such as a drawn signature survives the round trip. The look
// comes from demo-styles.css through ::part(); the shadow root carries only what makes `hidden` work.

/** One example file shown in the code view: the real file name (the tab label) and its text. */
export interface DemoCodeFile {
  name: string;
  code: string;
}

export type DemoCodeMode = 'preview' | 'code';

const template = `
<style>[hidden] { display: none !important; } code { font: inherit; }</style>
<div part="header">
  <div part="heading"><slot name="header"></slot></div>
  <div part="toggle" role="group" aria-label="View">
    <button type="button" part="toggle-button" data-mode="preview">Preview</button>
    <button type="button" part="toggle-button" data-mode="code">Code</button>
  </div>
</div>
<div part="preview"><slot></slot></div>
<div part="code" hidden>
  <div part="code-bar">
    <div part="tabs" role="tablist" aria-label="Files"></div>
    <button type="button" part="copy">Copy</button>
  </div>
  <div part="panels"></div>
</div>`;

/** How long the Copy button reads "Copied". */
const COPIED_MS = 1500;

export class DsfDemoCode extends HTMLElement {
  #files: readonly DemoCodeFile[] = [];
  #mode: DemoCodeMode = 'preview';
  #active = 0;
  #copiedTimer: ReturnType<typeof setTimeout> | undefined;
  readonly #root: ShadowRoot;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: 'open' });
    this.#root.innerHTML = template;
    for (const button of this.#root.querySelectorAll<HTMLButtonElement>('[part~="toggle-button"]')) {
      button.addEventListener('click', () => (this.mode = button.dataset.mode as DemoCodeMode));
    }
    this.#part('tabs').addEventListener('keydown', (e) => this.#onTabKey(e as KeyboardEvent));
    this.#part('copy').addEventListener('click', () => this.#copy());
    this.#render();
  }

  connectedCallback(): void {
    // A property set before the element was defined (upgrade) shadows the accessors: re-apply it.
    for (const key of ['files', 'mode'] as const) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        const value = this[key];
        delete (this as Partial<Record<typeof key, unknown>>)[key];
        (this as Record<typeof key, unknown>)[key] = value;
      }
    }
  }

  /** The example files, in tab order. Shown as plain text, never as HTML. */
  get files(): readonly DemoCodeFile[] {
    return this.#files;
  }

  set files(files: readonly DemoCodeFile[]) {
    const next = [...(files ?? [])];
    // A framework re-render may hand over a new array of the same files: keep the reader's tab then.
    const sameNames =
      next.length === this.#files.length && next.every((file, i) => file.name === this.#files[i].name);
    this.#files = next;
    if (!sameNames) this.#active = 0;
    this.#renderFiles();
  }

  /** `preview` (default) shows the card body; `code` hides it (never removes it) and shows the files. */
  get mode(): DemoCodeMode {
    return this.#mode;
  }

  set mode(mode: DemoCodeMode) {
    this.#mode = mode === 'code' ? 'code' : 'preview';
    this.#render();
  }

  #part(name: string): HTMLElement {
    return this.#root.querySelector(`[part~="${name}"]`)!;
  }

  #render(): void {
    const code = this.#mode === 'code';
    this.#part('preview').hidden = code;
    this.#part('code').hidden = !code;
    for (const button of this.#root.querySelectorAll<HTMLButtonElement>('[part~="toggle-button"]')) {
      const pressed = button.dataset.mode === this.#mode;
      button.setAttribute('aria-pressed', String(pressed));
      button.part.toggle('pressed', pressed);
    }
  }

  #renderFiles(): void {
    const tabs = this.#part('tabs');
    const panels = this.#part('panels');
    tabs.replaceChildren();
    panels.replaceChildren();
    this.#files.forEach((file, i) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `tab-${i}`;
      tab.part.add('tab');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', `panel-${i}`);
      tab.textContent = file.name;
      tab.addEventListener('click', () => this.#select(i));
      tabs.append(tab);

      const panel = document.createElement('div');
      panel.id = `panel-${i}`;
      panel.part.add('panel');
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      const pre = document.createElement('pre');
      pre.part.add('pre');
      pre.tabIndex = 0; // scrollable: reachable by keyboard
      const code = document.createElement('code');
      code.textContent = file.code;
      pre.append(code);
      panel.append(pre);
      panels.append(panel);
    });
    this.#select(this.#active);
  }

  #select(index: number, focus = false): void {
    this.#active = index;
    const tabs = this.#root.querySelectorAll<HTMLElement>('[part~="tab"]');
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.part.toggle('selected', selected);
    });
    this.#root.querySelectorAll<HTMLElement>('[part~="panel"]').forEach((panel, i) => (panel.hidden = i !== index));
    if (focus) tabs[index]?.focus();
  }

  #onTabKey(e: KeyboardEvent): void {
    const count = this.#files.length;
    if (!count) return;
    const next: Record<string, number> = {
      ArrowRight: (this.#active + 1) % count,
      ArrowLeft: (this.#active - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    this.#select(next[e.key], true);
  }

  async #copy(): Promise<void> {
    const file = this.#files[this.#active];
    if (!file) return;
    try {
      await navigator.clipboard.writeText(file.code);
    } catch {
      return; // no clipboard access: the code stays selectable
    }
    const button = this.#part('copy');
    button.textContent = 'Copied';
    clearTimeout(this.#copiedTimer);
    this.#copiedTimer = setTimeout(() => (button.textContent = 'Copy'), COPIED_MS);
  }
}

if (!customElements.get('dsf-demo-code')) customElements.define('dsf-demo-code', DsfDemoCode);

declare global {
  interface HTMLElementTagNameMap {
    'dsf-demo-code': DsfDemoCode;
  }
}
