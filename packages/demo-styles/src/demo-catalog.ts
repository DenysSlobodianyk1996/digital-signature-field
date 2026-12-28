// What the demo site shows: the frameworks and the examples every one of them has. Used by the shell in the
// browser and by apps/site/scripts/build-pages.mjs in Node, so nothing here touches the DOM.
import type { api } from './api-data.generated.js';

export interface DemoFramework {
  /** The demo's path on the site. */
  id: string;
  name: string;
  summary: string;
}

export interface DemoExample {
  /** The URL hash, and the `data-recipe` of the example's card in every demo. */
  id: string;
  title: string;
  summary: string;
  /** Keys of the API reference rows behind the example (api-data.generated.ts). */
  api: readonly (keyof typeof api)[];
  /** The picture on the start page: SVG content for a 360 × 176 view box, coloured with the design tokens. */
  art: string;
}

export const frameworks: readonly DemoFramework[] = [
  { id: 'angular', name: 'Angular', summary: 'Signal and reactive forms' },
  { id: 'angular-17', name: 'Angular 17', summary: 'ControlValueAccessor mode' },
  { id: 'react', name: 'React 19', summary: 'The element in JSX' },
  { id: 'vue', name: 'Vue 3', summary: 'The element in templates' },
  { id: 'html', name: 'HTML', summary: 'No framework, no bundler' },
];

const sheet = (x: number, y: number, w: number, h: number, look = 'fill="var(--well)" stroke="var(--outline-variant)"') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" stroke-width="1.5" ${look}/>`;
const pill = (x: number, y: number, w: number, fill = 'var(--art-tint)', h = 16) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;
const guide = (x: number, y: number, w: number) =>
  `<path d="M${x} ${y}h${w}" stroke="var(--guide)" stroke-width="1.5" stroke-dasharray="4 5"/>`;
const signature = (x: number, y: number, scale: number, ink = 'var(--ink)') =>
  `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 40C10 0 26-6 27 34S46 58 58 20 84-10 90 30 112 46 126 14 156 2 160 34C166 48 184 18 204 24S236 30 254 14" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;

export const examples: readonly DemoExample[] = [
  {
    id: 'default',
    title: 'Default',
    summary: 'Undo, redo and clear below the field, in a required form.',
    api: ['required', 'actions', 'labels', 'value', 'event:change'],
    art:
      sheet(40, 22, 280, 96) + guide(58, 98, 244) + signature(72, 48, 0.8) +
      pill(180, 130, 40) + pill(228, 130, 40) + pill(276, 130, 44, 'var(--primary)'),
  },
  {
    id: 'headless',
    title: 'Headless',
    summary: 'Hide the built-in buttons and drive the field from your own toolbar.',
    api: ['actions', 'undo()', 'clear()', 'event:dsf-history-change'],
    art:
      sheet(40, 20, 280, 86) + guide(58, 88, 244) + signature(72, 38, 0.8) +
      '<rect x="76" y="120" width="208" height="38" rx="19" fill="var(--surface)" stroke="var(--primary)" stroke-width="1.5"/>' +
      pill(88, 131, 52) + pill(150, 131, 52) + pill(212, 131, 60, 'var(--primary)'),
  },
  {
    id: 'custom-styles',
    title: 'Custom styles',
    summary: 'Change colours, borders and buttons from your own stylesheet.',
    api: ['styles'],
    art:
      sheet(40, 24, 280, 96, 'fill="#f8faff" stroke="#1a3fbf" style="stroke-width:4"') +
      '<path d="M60 100h240" stroke="#93a5e6" stroke-width="2"/>' + signature(72, 50, 0.8, '#1a3fbf') +
      pill(212, 134, 48, '#1a3fbf') + pill(268, 134, 52, '#f59e0b'),
  },
  {
    id: 'dialog',
    title: 'Preview and dialog',
    summary: 'Show the saved signature and edit a copy of it in a dialog.',
    api: ['value', 'event:change'],
    art:
      sheet(24, 20, 312, 136, 'fill="var(--surface)" stroke="var(--outline-variant)"') +
      pill(40, 36, 90, 'var(--outline-variant)', 8) + pill(40, 54, 60, 'var(--outline-variant)', 8) +
      '<rect x="84" y="34" width="220" height="132" rx="16" fill="var(--surface)" stroke="var(--primary)" stroke-width="1.5"/>' +
      sheet(98, 48, 192, 76) + signature(112, 66, 0.63) + pill(186, 136, 44) + pill(238, 136, 52, 'var(--primary)'),
  },
  {
    id: 'pen-options',
    title: 'Pen options',
    summary: 'Pick a pen colour and width, and download the result.',
    api: ['actions', 'actionsPosition', 'penColors', 'pressure', 'download()'],
    art:
      ['var(--ink)', '#1a3fbf', '#b91c1c']
        .map((c, i) => `<circle cx="${52 + i * 28}" cy="32" r="9" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`)
        .join('') +
      [2, 4, 7]
        .map((w, i) => `<path d="M${150 + i * 36} 32h20" stroke="var(--on-surface)" stroke-width="${w}" stroke-linecap="round"/>`)
        .join('') +
      pill(276, 24, 44) + sheet(40, 54, 280, 102) + guide(58, 136, 244) + signature(72, 80, 0.8, '#1a3fbf'),
  },
  {
    id: 'side-rail',
    title: 'Side rail',
    summary: 'Icon buttons at the side, following the text direction.',
    api: ['actionsPosition', 'labels'],
    art:
      sheet(92, 24, 228, 128) + guide(108, 130, 196) + signature(112, 66, 0.72) +
      [30, 68, 106]
        .map((y, i) => `<rect x="42" y="${y}" width="34" height="30" rx="10" fill="var(--${i ? 'art-tint' : 'primary'})"/>`)
        .join(''),
  },
];
