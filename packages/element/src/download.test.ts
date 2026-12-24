import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DigitalSignatureFieldElement } from '@digital-signature-field/element';
import { changes, draw, mount, type Point } from './test-utils';

interface SavedFile {
  name: string;
  image: Promise<ImageBitmap>;
  type: Promise<string>;
}

/** Files handed to the browser's download manager: the one boundary replaced here, so nothing is saved to disk. */
let saved: SavedFile[];

beforeEach(() => {
  saved = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    const blob = fetch(this.href).then((r) => r.blob());
    saved.push({ name: this.download, image: blob.then((b) => createImageBitmap(b)), type: blob.then((b) => b.type) });
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const LINE: Point[] = [[10, 10], [60, 10]];

function signed(attrs: Record<string, string> = {}): DigitalSignatureFieldElement {
  const el = mount(attrs);
  draw(el, LINE);
  return el;
}

const button = (el: DigitalSignatureFieldElement) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>('[part~="action-download"]');

describe('download()', () => {
  it('saves the signature as signature.png, at twice the drawing-area size', async () => {
    const el = signed();
    const { width, height } = el.toJSON()!;
    await el.download();
    expect(saved.map((f) => f.name)).toEqual(['signature.png']);
    expect(await saved[0]!.type).toBe('image/png');
    const image = await saved[0]!.image;
    expect([image.width, image.height]).toEqual([Math.round(width * 2), Math.round(height * 2)]);
  });

  it.each(['svg', 'png', 'json'])('saves a PNG when value-format is %s', async (format) => {
    await signed({ 'value-format': format }).download();
    expect(await saved[0]!.type).toBe('image/png');
  });

  it('takes the scale from its options', async () => {
    const el = signed();
    await el.download({ scale: 1 });
    expect((await saved[0]!.image).width).toBe(Math.round(el.toJSON()!.width));
  });

  it('does nothing while the field is empty, also after a clear', async () => {
    await mount().download();
    const el = signed();
    el.clear();
    await el.download();
    expect(saved).toEqual([]);
  });

  it('changes neither the value nor the history', async () => {
    const el = signed();
    const seen = changes(el);
    const before = el.value;
    await el.download();
    expect(seen).toEqual([]);
    expect(el.value).toBe(before);
    expect(el.canRedo).toBe(false);
  });
});

describe('download file name', () => {
  it.each([
    ['contract-42', 'contract-42.png'],
    ['  contract 42 ', 'contract 42.png'],
    ['v1.2', 'v1.2.png'],
    ['contract-42.png', 'contract-42.png'],
    ['contract-42.PNG', 'contract-42.png'],
    ['', 'signature.png'],
    ['.png', 'signature.png'],
  ])('download-filename="%s" saves %s', async (name, file) => {
    await signed({ 'download-filename': name }).download();
    expect(saved[0]!.name).toBe(file);
  });

  it('downloadFilename reflects to the attribute, and the filename option wins over it', async () => {
    const el = signed();
    expect(el.downloadFilename).toBe('signature');
    el.downloadFilename = 'contract-42';
    expect(el.getAttribute('download-filename')).toBe('contract-42');
    await el.download({ filename: 'other' });
    await el.download();
    expect(saved.map((f) => f.name)).toEqual(['other.png', 'contract-42.png']);
  });
});

describe('download action', () => {
  it('is opt-in', () => {
    expect(button(mount())).toBeNull();
    const shown = button(mount({ actions: 'undo clear download' }))!;
    expect(shown.getAttribute('aria-label')).toBe('Download');
    expect(shown.textContent!.trim()).toBe('Download');
  });

  it('saves the current signature on every click', async () => {
    const el = signed({ actions: 'download', 'download-filename': 'contract-42' });
    button(el)!.click();
    button(el)!.click();
    await vi.waitFor(() => expect(saved.map((f) => f.name)).toEqual(['contract-42.png', 'contract-42.png']));
  });

  it('is available only while there is a signature', () => {
    const el = mount({ actions: 'download' });
    expect(button(el)!.disabled).toBe(true);
    draw(el, LINE);
    expect(button(el)!.disabled).toBe(false);
    el.clear();
    expect(button(el)!.disabled).toBe(true);
  });

  it('works while the field is readonly', async () => {
    const el = signed({ actions: 'undo clear download' });
    el.readOnly = true;
    expect(button(el)!.disabled).toBe(false);
    button(el)!.click();
    await vi.waitFor(() => expect(saved).toHaveLength(1));
  });

  it('is disabled with the field or its fieldset; the method still works', async () => {
    const el = signed({ actions: 'download' });
    el.disabled = true;
    expect(button(el)!.disabled).toBe(true);
    await el.download();
    expect(saved).toHaveLength(1);
    el.disabled = false;
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    document.body.append(fieldset);
    fieldset.append(el);
    expect(button(el)!.disabled).toBe(true);
  });

  it('uses the download label', () => {
    const el = mount({ actions: 'download' });
    el.labels = { download: 'Herunterladen' };
    expect(button(el)!.getAttribute('aria-label')).toBe('Herunterladen');
  });
});
