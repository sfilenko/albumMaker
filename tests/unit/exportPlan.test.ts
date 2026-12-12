import { expect, test } from 'vitest';
import { exportPlan, jobKind } from '../../src/export/export';
import { createAlbum, updateSettings } from '../../src/model/album';
import type { FormatId } from '../../src/model/types';
import { FORMAT_PRESETS } from '../../src/model/units';

const pages = (jobs: ReturnType<typeof exportPlan>) => jobs.filter((j) => jobKind(j) === 'pages');
const spreads = (jobs: ReturnType<typeof exportPlan>) => jobs.filter((j) => jobKind(j) === 'spreads');

test('the default 30x30 album gives 15 spread jobs of 6614x3425 px and 30 page jobs, and no job uses the cover', () => {
  const a = createAlbum('x');
  const jobs = exportPlan(a);
  expect(spreads(jobs)).toHaveLength(15);
  expect(pages(jobs)).toHaveLength(30);
  expect(spreads(jobs)[0]).toEqual({
    file: 'spreads/01.jpg',
    spreadId: a.spreads[1].id,
    regionMm: { x: 0, y: 0, w: 560, h: 290 },
    px: { w: 6614, h: 3425 },
  });
  expect(jobs.some((j) => j.spreadId === a.spreads[0].id)).toBe(false);
});

test('with bleed, page-001 is the left 283x290 mm of spread 1 at 3343x3425 px, and page-002 starts at the fold', () => {
  const a = createAlbum('x');
  const [p1, p2] = pages(exportPlan(a));
  expect(p1).toEqual({ file: 'pages/page-001.jpg', spreadId: a.spreads[1].id, regionMm: { x: 0, y: 0, w: 283, h: 290 }, px: { w: 3343, h: 3425 } });
  expect(p2.file).toBe('pages/page-002.jpg');
  expect(p2.regionMm).toEqual({ x: 277, y: 0, w: 283, h: 290 });
  expect(pages(exportPlan(a)).at(-1)!.file).toBe('pages/page-030.jpg');
});

test('without bleed, a page is the 277x284 mm trim at 3272x3354 px', () => {
  const a = updateSettings(createAlbum('x'), { pageExport: 'trim' });
  const [p1, p2] = pages(exportPlan(a));
  expect(p1.regionMm).toEqual({ x: 3, y: 3, w: 277, h: 284 });
  expect(p1.px).toEqual({ w: 3272, h: 3354 });
  expect(p2.regionMm).toEqual({ x: 280, y: 3, w: 277, h: 284 });
});

test("'single-right' gives 28 page jobs, and page-001 is the right side of spread 1", () => {
  const a = updateSettings(createAlbum('x'), { bookStart: 'single-right' });
  const p = pages(exportPlan(a));
  expect(p).toHaveLength(28);
  expect(p[0].spreadId).toBe(a.spreads[1].id);
  expect(p[0].regionMm.x).toBe(277);
  expect(p.at(-1)!.spreadId).toBe(a.spreads[15].id);
  expect(p.at(-1)!.regionMm.x).toBe(0);
  expect(spreads(exportPlan(a))).toHaveLength(15);
});

test('each preset gives spread jobs of its Cyfrolab file size in px', () => {
  const want: Record<Exclude<FormatId, 'custom'>, { w: number; h: number }> = {
    'cyfrolab-30x30': { w: 6614, h: 3425 },
    'cyfrolab-23x23': { w: 5563, h: 2882 },
    'cyfrolab-20x30': { w: 4819, h: 3425 },
    'cyfrolab-29x19': { w: 6685, h: 2280 },
    'cyfrolab-19x19': { w: 4406, h: 2280 },
  };
  for (const [id, px] of Object.entries(want) as [Exclude<FormatId, 'custom'>, { w: number; h: number }][]) {
    const a = updateSettings(createAlbum('x'), { format: { id, ...FORMAT_PRESETS[id] } });
    expect(spreads(exportPlan(a)).map((j) => j.px), id).toEqual(Array(15).fill(px));
  }
});

test("'single-right' at 23x23 keeps the page order, with pages of half the spread", () => {
  const a = updateSettings(createAlbum('x'), { bookStart: 'single-right', format: { id: 'cyfrolab-23x23', ...FORMAT_PRESETS['cyfrolab-23x23'] } });
  const p = pages(exportPlan(a));
  expect(p).toHaveLength(28);
  expect(p[0].spreadId).toBe(a.spreads[1].id);
  expect(p[0].regionMm).toEqual({ x: 232.5, y: 0, w: 238.5, h: 244 });
  expect(p[1].spreadId).toBe(a.spreads[2].id);
  expect(p[1].regionMm.x).toBe(0);
});
