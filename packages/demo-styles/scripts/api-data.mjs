// Generates src/api-data.generated.ts, the content of the demo shell's API and Styling tabs, from
// docs/api.md, so the demos never repeat the API reference by hand. The names each example lists are in
// src/demo-catalog.ts; a name that is missing there fails the shell's typecheck.
import { readFile, writeFile } from 'node:fs/promises';

const source = await readFile(new URL('../../../docs/api.md', import.meta.url), 'utf8');
const element = source.split(/^## /m).find((part) => part.includes('### Attributes / properties'));

const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const html = (text) =>
  escape(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const plain = (text) => text.replaceAll('`', '').replaceAll('**', '');

/** The text of one `### heading` of the element's reference. */
function section(heading) {
  const start = element.indexOf(`### ${heading}\n`);
  if (start < 0) throw new Error(`docs/api.md: no "### ${heading}"`);
  return element.slice(start).split('\n### ')[0];
}

/** The body rows of a section's table, as arrays of cells. */
const rows = (heading) =>
  section(heading)
    .split('\n')
    .filter((line) => line.startsWith('| '))
    .slice(2)
    .map((line) =>
      line
        .split(/(?<!\\)\|/)
        .slice(1, -1)
        .map((cell) => cell.trim().replaceAll('\\|', '|')),
    );

const api = {};
for (const [attribute, property, type, initial, notes] of rows('Attributes / properties')) {
  const names = [...new Set([plain(attribute), plain(property)])].filter((name) => name !== '—');
  const detail = initial === '—' ? plain(type) : `${plain(type)}, default ${plain(initial)}`;
  api[names.at(-1)] = { name: names.join(' / '), detail, html: html(notes) };
}
for (const [signature, effect] of rows('Methods')) {
  const name = plain(signature).match(/^\w+/)[0];
  api[`${name}()`] = { name: plain(signature), detail: 'method', html: html(effect) };
}
for (const [name, detail, when] of rows('Events')) {
  api[`event:${plain(name).split(' / ')[0]}`] = { name: plain(name), detail: `event, ${plain(detail)}`, html: html(when) };
}

const styling = [...section('Styling').matchAll(/^\*\*(.+?):\*\* (.+)$/gm)].map(([, name, text]) => ({
  name,
  detail: '',
  html: html(text),
}));
if (!styling.length) throw new Error('docs/api.md: no "**Name:** text" paragraphs under "### Styling"');

await writeFile(
  new URL('../src/api-data.generated.ts', import.meta.url),
  `// Generated from docs/api.md by scripts/api-data.mjs. Do not edit.
export const api = ${JSON.stringify(api, null, 2)} as const;

export const styling = ${JSON.stringify(styling, null, 2)} as const;
`,
);
