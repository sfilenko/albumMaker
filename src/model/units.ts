// All album geometry is in millimetres; pixels appear only at export time.
import type { AlbumSettings, FormatId } from './types';

export const DPI = 300;
export const PX_PER_MM = DPI / 25.4;

/** The bleed on each side of every format. Cyfrolab files are the trim plus 3 mm per side. */
export const BLEED_MM = 3;

/** Cyfrolab trim sizes of a whole spread (pro.cyfrolab.com/photobooks/<product>/<size>). */
export const FORMAT_PRESETS: Record<Exclude<FormatId, 'custom'>, { trimWMm: number; trimHMm: number }> = {
  'cyfrolab-30x30': { trimWMm: 554, trimHMm: 284 },
  'cyfrolab-23x23': { trimWMm: 465, trimHMm: 238 },
  'cyfrolab-20x30': { trimWMm: 402, trimHMm: 284 },
  'cyfrolab-29x19': { trimWMm: 560, trimHMm: 187 },
  'cyfrolab-19x19': { trimWMm: 367, trimHMm: 187 },
};

/** The trim width and height that "own size" accepts, in millimetres. */
export const CUSTOM_LIMITS = { w: { min: 100, max: 1000 }, h: { min: 100, max: 500 } };

/**
 * The spread geometry of the album's format. The trim is the finished spread, each page is half
 * of its width, and the canvas is the trim plus the bleed on each side.
 */
export interface Geometry { trimW: number; trimH: number; pageW: number; foldX: number; bleed: number; canvasW: number; canvasH: number }

export function geometry(s: AlbumSettings): Geometry {
  const trimW = s.format.trimWMm;
  const trimH = s.format.trimHMm;
  const bleed = s.bleedMm;
  return { trimW, trimH, pageW: trimW / 2, foldX: trimW / 2, bleed, canvasW: trimW + 2 * bleed, canvasH: trimH + 2 * bleed };
}

export function mmToPx(mm: number): number {
  return Math.round(mm * PX_PER_MM);
}

export function canvasSizeMm(s: AlbumSettings): { w: number; h: number } {
  const g = geometry(s);
  return { w: g.canvasW, h: g.canvasH };
}
