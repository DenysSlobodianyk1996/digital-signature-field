import { decodeBase64 } from './base64';

/** File name of a download, without the extension, when none is configured. */
export const DEFAULT_DOWNLOAD_FILENAME = 'signature';

/** Scale of a downloaded PNG: sharp on high-density screens and in documents. */
export const DOWNLOAD_SCALE = 2;

/** How long the file's object URL lives. Some browsers read it well after the click. */
const URL_LIFETIME_MS = 40_000;

/** A configured file name without surrounding spaces or a `.png` ending (which is always added), or `''`. */
export function baseFilename(name: string | null | undefined): string {
  return (name ?? '').trim().replace(/\.png$/i, '').trim();
}

/** Hands a PNG data URL to the browser's download manager as `<filename>.png`. */
export function savePng(dataUrl: string, filename: string): void {
  const bytes = decodeBase64(dataUrl.slice(dataUrl.indexOf(',') + 1));
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/png' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), URL_LIFETIME_MS);
}
