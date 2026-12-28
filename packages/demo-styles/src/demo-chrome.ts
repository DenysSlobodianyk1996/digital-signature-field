// The top bar and the footer every page shares, and the light / dark theme. The two *Html functions also run
// in Node (apps/site/scripts/build-pages.mjs writes them into the start page and 404.html).

const REPO = 'https://github.com/DenysSlobodianyk1996/digital-signature-field';
const NPM = 'https://www.npmjs.com/package/@digital-signature-field';

const icon = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

/** `home`: the start page's URL, or `null` for a demo served on its own (local dev), which has none. */
export function topBarHtml(home: string | null, menu = false): string {
  const href = home ?? `${REPO}#demos`;
  return `<header class="dsf-demo-appbar">
  ${menu ? `<button type="button" class="dsf-demo-icon dsf-demo-menu" aria-label="Examples list" aria-expanded="false" aria-controls="dsf-demo-sidenav">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>` : ''}
  <a class="dsf-demo-brand" href="${href}" aria-label="Signature Field"><svg viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="8" fill="var(--primary)"/><path d="M6 19c3-9 6-10 6-4s2 5 4-1 4-4 3 0 2 4 5 1M6 23.5h18" fill="none" stroke="var(--on-primary)" stroke-width="2" stroke-linecap="round"/></svg><span>Signature Field</span></a>
  <nav aria-label="Site"><a href="${href}">Examples</a><a href="${REPO}">GitHub</a></nav>
  <button type="button" class="dsf-demo-icon dsf-demo-theme" aria-label="Switch to dark theme">${icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>')}</button>
</header>`;
}

export function footerHtml(): string {
  return `<footer class="dsf-demo-footer">
  <a href="${REPO}">GitHub</a>
  <a href="${NPM}/element">npm · element</a>
  <a href="${NPM}/angular">npm · angular</a>
</footer>`;
}

/** localStorage that never throws: it only holds conveniences. */
export const remembered = {
  get(key: 'theme' | 'framework'): string | null {
    try {
      return localStorage.getItem(`dsf-demo-${key}`);
    } catch {
      return null;
    }
  },
  set(key: 'theme' | 'framework', value: string): void {
    try {
      localStorage.setItem(`dsf-demo-${key}`, value);
    } catch {
      // Storage is blocked: the choice lasts for this page only.
    }
  },
};

/**
 * Wires the theme button. The page follows the system theme until the reader picks one, which is stored and
 * set as `data-theme` on the root (each page also applies it inline in its head, before the first paint).
 */
export function initTheme(root: ParentNode): void {
  const html = document.documentElement;
  const button = root.querySelector<HTMLButtonElement>('.dsf-demo-theme')!;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (html.dataset.theme ? html.dataset.theme === 'dark' : system.matches);
  const label = () => button.setAttribute('aria-label', `Switch to ${isDark() ? 'light' : 'dark'} theme`);

  const stored = remembered.get('theme');
  if (stored === 'dark' || stored === 'light') html.dataset.theme = stored;
  label();
  system.addEventListener('change', label);
  button.addEventListener('click', () => {
    html.dataset.theme = isDark() ? 'light' : 'dark';
    remembered.set('theme', html.dataset.theme);
    label();
  });
}
