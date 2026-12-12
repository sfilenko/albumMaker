import { expect, test } from 'vitest';
import type { AlbumSettings, FormatId } from '../../src/model/types';
import { DEFAULT_SETTINGS } from '../../src/model/types';
import { BLEED_MM, canvasSizeMm, FORMAT_PRESETS, geometry, mmToPx } from '../../src/model/units';

const withPreset = (id: Exclude<FormatId, 'custom'>): AlbumSettings => ({
  ...DEFAULT_SETTINGS,
  format: { id, ...FORMAT_PRESETS[id] },
});

test('mmToPx rounds at 300 dpi', () => {
  expect(mmToPx(606)).toBe(7157);
  expect(mmToPx(306)).toBe(3614);
  expect(mmToPx(300)).toBe(3543);
});

test('the presets hold the Cyfrolab trim sizes of a spread', () => {
  expect(FORMAT_PRESETS).toEqual({
    'cyfrolab-30x30': { trimWMm: 554, trimHMm: 284 },
    'cyfrolab-23x23': { trimWMm: 465, trimHMm: 238 },
    'cyfrolab-20x30': { trimWMm: 402, trimHMm: 284 },
    'cyfrolab-29x19': { trimWMm: 560, trimHMm: 187 },
    'cyfrolab-19x19': { trimWMm: 367, trimHMm: 187 },
  });
});

test('the default album is Cyfrolab 30x30 with a 3 mm bleed: canvas 560x290 mm', () => {
  expect(DEFAULT_SETTINGS.format).toEqual({ id: 'cyfrolab-30x30', trimWMm: 554, trimHMm: 284 });
  expect(DEFAULT_SETTINGS.bleedMm).toBe(BLEED_MM);
  expect(BLEED_MM).toBe(3);
  expect(canvasSizeMm(DEFAULT_SETTINGS)).toEqual({ w: 560, h: 290 });
});

test('geometry of 30x30: pages of 277 mm, the fold at 277 mm, the canvas 3 mm larger on each side', () => {
  expect(geometry(withPreset('cyfrolab-30x30'))).toEqual({
    trimW: 554,
    trimH: 284,
    pageW: 277,
    foldX: 277,
    bleed: 3,
    canvasW: 560,
    canvasH: 290,
  });
});

test('geometry of a custom size halves the width into pages', () => {
  const g = geometry({ ...DEFAULT_SETTINGS, format: { id: 'custom', trimWMm: 500, trimHMm: 250 } });
  expect(g).toMatchObject({ trimW: 500, trimH: 250, pageW: 250, foldX: 250, canvasW: 506, canvasH: 256 });
});

test('the spread file of each preset is the Cyfrolab file size in px', () => {
  const px = (id: Exclude<FormatId, 'custom'>) => {
    const c = canvasSizeMm(withPreset(id));
    return [mmToPx(c.w), mmToPx(c.h)];
  };
  expect(px('cyfrolab-30x30')).toEqual([6614, 3425]);
  expect(px('cyfrolab-23x23')).toEqual([5563, 2882]);
  expect(px('cyfrolab-20x30')).toEqual([4819, 3425]);
  expect(px('cyfrolab-29x19')).toEqual([6685, 2280]);
  expect(px('cyfrolab-19x19')).toEqual([4406, 2280]);
});
