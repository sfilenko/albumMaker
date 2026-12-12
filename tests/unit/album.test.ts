import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  addPhotos,
  addSpread,
  applyTemplate,
  clearCell,
  createAlbum,
  moveSpread,
  photoUsage,
  placePhoto,
  removePhoto,
  removeSpread,
  normalizeAlbum,
  swapCells,
  updateSettings,
} from '../../src/model/album';
import { effectiveDpi, visiblePart } from '../../src/model/crop';
import { cellRects } from '../../src/model/layout';
import { cellCount, templateLayout, TEMPLATES } from '../../src/model/templates';
import type { Album, BookFormat, PhotoMeta } from '../../src/model/types';
import { FORMAT_PRESETS } from '../../src/model/units';

const meta = (id: string, name = `${id}.jpg`): PhotoMeta => ({
  id,
  name,
  size: 1000,
  width: 6000,
  height: 4000,
  takenAt: null,
  lastModified: 0,
});

function withPhotos(n: number): Album {
  return addPhotos(createAlbum('Весілля'), Array.from({ length: n }, (_, i) => meta(`p${i + 1}`)));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000);
});

afterEach(() => {
  vi.useRealTimers();
});

test('a new album has a cover and 15 spreads on template full', () => {
  const a = createAlbum('Весілля');
  expect(a.spreads).toHaveLength(16);
  expect(a.spreads[0].isCover).toBe(true);
  expect(a.spreads.slice(1).every((s) => !s.isCover)).toBe(true);
  expect(a.spreads.every((s) => s.templateId === 'full' && s.cells.length === 1)).toBe(true);
});

test('addPhotos keeps photos in numeric-aware name order', () => {
  const a = addPhotos(createAlbum('x'), [meta('a', 'IMG_10.jpg'), meta('b', 'IMG_2.jpg')]);
  expect(a.photos.map((p) => p.name)).toEqual(['IMG_2.jpg', 'IMG_10.jpg']);
});

test('applyTemplate from g8 with 8 photos to p12 keeps the first 3 in order', () => {
  let a = withPhotos(8);
  const sp = a.spreads[1];
  a = applyTemplate(a, sp.id, 'g8');
  for (let i = 0; i < 8; i++) a = placePhoto(a, { spreadId: sp.id, cellIndex: i }, `p${i + 1}`);
  a = applyTemplate(a, sp.id, 'p12');
  expect(a.spreads[1].cells.map((c) => c.photoId)).toEqual(['p1', 'p2', 'p3']);
  expect(photoUsage(a).has('p4')).toBe(false);
  expect(a.photos).toHaveLength(8);
});

test('applyTemplate from full to two leaves the second cell empty', () => {
  let a = withPhotos(1);
  const id = a.spreads[1].id;
  a = placePhoto(a, { spreadId: id, cellIndex: 0 }, 'p1');
  a = applyTemplate(a, id, 'two');
  expect(a.spreads[1].cells.map((c) => c.photoId)).toEqual(['p1', null]);
});

test('swapCells across two spreads swaps photo and crop', () => {
  let a = withPhotos(2);
  const x = { spreadId: a.spreads[1].id, cellIndex: 0 };
  const y = { spreadId: a.spreads[2].id, cellIndex: 0 };
  a = placePhoto(placePhoto(a, x, 'p1'), y, 'p2');
  a = { ...a, spreads: a.spreads.map((s, i) => (i === 1 ? { ...s, cells: [{ ...s.cells[0], crop: { cx: 0.4, cy: 0.5, zoom: 2 } }] } : s)) };
  a = swapCells(a, x, y);
  expect(a.spreads[1].cells[0]).toEqual({ photoId: 'p2', crop: { cx: 0.5, cy: 0.5, zoom: 1 } });
  expect(a.spreads[2].cells[0]).toEqual({ photoId: 'p1', crop: { cx: 0.4, cy: 0.5, zoom: 2 } });
});

test('the same photo can be in two cells, and photoUsage counts both', () => {
  let a = withPhotos(1);
  a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex: 0 }, 'p1');
  a = placePhoto(a, { spreadId: a.spreads[2].id, cellIndex: 0 }, 'p1');
  expect(photoUsage(a).get('p1')).toBe(2);
});

test('removePhoto empties every cell that uses the photo', () => {
  let a = withPhotos(2);
  a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex: 0 }, 'p1');
  a = placePhoto(a, { spreadId: a.spreads[2].id, cellIndex: 0 }, 'p1');
  a = placePhoto(a, { spreadId: a.spreads[3].id, cellIndex: 0 }, 'p2');
  a = removePhoto(a, 'p1');
  expect(a.photos.map((p) => p.id)).toEqual(['p2']);
  expect(a.spreads[1].cells[0].photoId).toBeNull();
  expect(a.spreads[2].cells[0].photoId).toBeNull();
  expect(a.spreads[3].cells[0].photoId).toBe('p2');
});

test('clearCell empties one cell', () => {
  let a = withPhotos(1);
  const ref = { spreadId: a.spreads[1].id, cellIndex: 0 };
  a = clearCell(placePhoto(a, ref, 'p1'), ref);
  expect(a.spreads[1].cells[0].photoId).toBeNull();
});

test('the cover cannot be removed or moved', () => {
  const a = createAlbum('x');
  expect(removeSpread(a, a.spreads[0].id)).toBe(a);
  expect(moveSpread(a, 0, 4)).toBe(a);
  const moved = moveSpread(a, 3, 0);
  expect(moved.spreads[0].isCover).toBe(true);
  expect(moved.spreads[1].id).toBe(a.spreads[3].id);
});

test('addSpread adds a spread after the given index, and removeSpread removes one', () => {
  const a = createAlbum('x');
  const b = addSpread(a, 2);
  expect(b.spreads).toHaveLength(17);
  expect(b.spreads[2].id).toBe(a.spreads[2].id);
  expect(b.spreads[4].id).toBe(a.spreads[3].id);
  expect(removeSpread(b, b.spreads[3].id).spreads).toHaveLength(16);
});

test('a switch of bookStart and back leaves every cell unchanged', () => {
  let a = withPhotos(2);
  a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex: 0 }, 'p1');
  a = placePhoto(a, { spreadId: a.spreads[15].id, cellIndex: 0 }, 'p2');
  const cells = a.spreads.map((s) => s.cells);
  a = updateSettings(a, { bookStart: 'single-right' });
  a = updateSettings(a, { bookStart: 'full-spread' });
  expect(a.spreads.map((s) => s.cells)).toEqual(cells);
});

test('every operation gives a new updatedAt', () => {
  const a = createAlbum('x');
  vi.setSystemTime(2_000);
  expect(addSpread(a, 1).updatedAt).toBe(2_000);
  expect(updateSettings(a, { gapMm: 12 }).updatedAt).toBe(2_000);
});

const F30: BookFormat = { id: 'cyfrolab-30x30', ...FORMAT_PRESETS['cyfrolab-30x30'] };
const F23: BookFormat = { id: 'cyfrolab-23x23', ...FORMAT_PRESETS['cyfrolab-23x23'] };
const F19: BookFormat = { id: 'cyfrolab-19x19', ...FORMAT_PRESETS['cyfrolab-19x19'] };

/** An album as an older version stored it: no format key, and its own bleed. */
function olderAlbum(bleedMm: number): Album {
  const a = createAlbum('old');
  const { format: _format, ...settings } = a.settings;
  return { ...a, settings: { ...settings, bleedMm } as Album['settings'] };
}

test('normalizeAlbum gives an album with no format Cyfrolab 30x30, and sets its bleed 5 to 3', () => {
  const n = normalizeAlbum(olderAlbum(5));
  expect(n.settings.format).toEqual(F30);
  expect(n.settings.bleedMm).toBe(3);
});

test('normalizeAlbum keeps every other setting, the spreads and the photos', () => {
  let a = addPhotos(createAlbum('x'), [meta('p1')]);
  a = updateSettings(a, { gapMm: 9, background: '#ffffff', format: F23 });
  const n = normalizeAlbum(a);
  expect(n).toEqual(a);
});

test('normalizeAlbum gives a preset id the preset size, keeps a valid custom size, and drops a broken one', () => {
  const withFormat = (format: unknown) => ({ ...createAlbum('x'), settings: { ...createAlbum('x').settings, format } }) as Album;
  expect(normalizeAlbum(withFormat({ id: 'cyfrolab-23x23', trimWMm: 1, trimHMm: 1 })).settings.format).toEqual(F23);
  expect(normalizeAlbum(withFormat({ id: 'custom', trimWMm: 500, trimHMm: 250 })).settings.format).toEqual({ id: 'custom', trimWMm: 500, trimHMm: 250 });
  expect(normalizeAlbum(withFormat({ id: 'custom', trimWMm: 'x', trimHMm: 250 })).settings.format).toEqual(F30);
  expect(normalizeAlbum(withFormat({ id: 'a5' })).settings.format).toEqual(F30);
  expect(normalizeAlbum(withFormat(null)).settings.format).toEqual(F30);
});

test('a format change keeps every photo in its cell and every layout proportion', () => {
  let a = addPhotos(createAlbum('x'), [meta('p1'), meta('p2'), meta('p3')]);
  a = applyTemplate(a, a.spreads[1].id, 'row3');
  a.photos.forEach((p, cellIndex) => (a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex }, p.id)));
  const b = updateSettings(a, { format: F23 });
  expect(b.spreads.map((s) => s.cells.map((c) => c.photoId))).toEqual(a.spreads.map((s) => s.cells.map((c) => c.photoId)));
  expect(b.spreads.map((s) => s.layout)).toEqual(a.spreads.map((s) => s.layout));
  // The cells take the new size: the full canvas of 23x23 is 471 mm wide.
  const widths = cellRects(b.spreads[1].layout, b.settings).map((r) => r.w);
  expect(widths.reduce((x, y) => x + y, 0)).toBeLessThan(471);
  expect(cellRects(b.spreads[2].layout, b.settings)[0].w).toBe(471);
});

test('the dpi of a placed photo follows the format: 30x30 to 19x19 makes the cell smaller and the dpi higher', () => {
  let a = addPhotos(createAlbum('x'), [meta('p1')]);
  a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex: 0 }, 'p1');
  const dpi = (x: Album) => effectiveDpi(6000, 4000, cellRects(x.spreads[1].layout, x.settings)[0], x.spreads[1].cells[0].crop);
  const b = updateSettings(a, { format: F19 });
  expect(dpi(b)).toBeGreaterThan(dpi(a));
});

test('a zoomed and moved crop still shows only the photo after a format change', () => {
  let a = addPhotos(createAlbum('x'), [meta('p1')]);
  a = placePhoto(a, { spreadId: a.spreads[1].id, cellIndex: 0 }, 'p1');
  const crop = { cx: 0.95, cy: 0.05, zoom: 3 };
  a = { ...a, spreads: a.spreads.map((s, i) => (i === 1 ? { ...s, cells: [{ ...s.cells[0], crop }] } : s)) };
  for (const format of [F23, F19, { id: 'custom' as const, trimWMm: 1000, trimHMm: 100 }]) {
    const b = updateSettings(a, { format });
    const { src } = visiblePart(6000, 4000, cellRects(b.spreads[1].layout, b.settings)[0], b.spreads[1].cells[0].crop);
    expect(src.sx).toBeGreaterThanOrEqual(-1e-6);
    expect(src.sy).toBeGreaterThanOrEqual(-1e-6);
    expect(src.sx + src.sw).toBeLessThanOrEqual(6000 + 1e-6);
    expect(src.sy + src.sh).toBeLessThanOrEqual(4000 + 1e-6);
  }
});

test('at 19x19 every template keeps all its cells, each with a positive size', () => {
  const s = updateSettings(createAlbum('x'), { format: F19 }).settings;
  for (const t of TEMPLATES) {
    const rects = cellRects(templateLayout(t.id), s);
    expect(rects, t.id).toHaveLength(cellCount(templateLayout(t.id)));
    for (const r of rects) {
      expect(r.w, t.id).toBeGreaterThan(0);
      expect(r.h, t.id).toBeGreaterThan(0);
    }
  }
});

test('a format change on a new album with no photos gives the new shape', () => {
  const b = updateSettings(createAlbum('x'), { format: F23 });
  expect(b.photos).toEqual([]);
  expect(cellRects(b.spreads[1].layout, b.settings)).toEqual([{ x: 0, y: 0, w: 471, h: 244 }]);
});
