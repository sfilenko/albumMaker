# Plan: book-format

_Brief: `.devflow/brief.md` · Created: 2026-12-12_

## Overview

Three phases. Phase 1 fixes the export file itself: the standard `sRGB IEC61966-2.1` ICC profile
and the `spreads/NN.jpg` names. It does not depend on the format, and it is the smallest change
that removes the colour-profile error. Phase 2 replaces the hard-coded 600×300 mm geometry with a
book format stored in the album settings: model, geometry, loading of older albums, the export
sizes, and every editor view that draws the spread. New and older albums get Cyfrolab 30×30.
Phase 3 adds the format choice to the settings dialog, removes the bleed field, and corrects the
page-export labels. The order puts the data contract (Phase 2) before the control that edits it
(Phase 3), so Phase 3 changes only the UI.

## Changed Contracts

```ts
// src/model/types.ts
export type FormatId =
  | 'cyfrolab-30x30' | 'cyfrolab-23x23' | 'cyfrolab-20x30' | 'cyfrolab-29x19' | 'cyfrolab-19x19'
  | 'custom';
export interface BookFormat { id: FormatId; trimWMm: number; trimHMm: number }
export interface AlbumSettings { /* existing fields */ format: BookFormat }
// `bleedMm` stays in AlbumSettings, and its value is always BLEED_MM (3).
// DEFAULT_SETTINGS.format = { id: 'cyfrolab-30x30', trimWMm: 554, trimHMm: 284 }.

// src/model/units.ts
export const BLEED_MM = 3;
export const FORMAT_PRESETS: Record<Exclude<FormatId, 'custom'>, { trimWMm: number; trimHMm: number }>;
export const CUSTOM_LIMITS: { w: { min: number; max: number }; h: { min: number; max: number } };
export interface Geometry { trimW: number; trimH: number; pageW: number; foldX: number; bleed: number; canvasW: number; canvasH: number }
export function geometry(s: AlbumSettings): Geometry;              // pageW = foldX = trimW / 2
export function canvasSizeMm(s: AlbumSettings): { w: number; h: number }; // was (bleedMm: number)
// Removed: TRIM_W, TRIM_H, PAGE_W, FOLD_X.

// src/model/pages.ts
export function cellSides(rect: Rect, s: AlbumSettings): Side[];   // was (rect, bleedMm: number)

// src/model/album.ts
export function normalizeAlbum(a: Album): Album; // missing format -> Cyfrolab 30×30; bleedMm -> 3

// src/export/icc.ts (new)
export function srgbProfile(): Uint8Array<ArrayBuffer>; // ICC v2 profile, description 'sRGB IEC61966-2.1'

// src/export/jpeg.ts
export function setJpegIcc(bytes: Uint8Array, profile: Uint8Array): Uint8Array<ArrayBuffer>;

// src/export/export.ts
// Spread job file names change from `spreads/spread-NN.jpg` to `spreads/NN.jpg`.
```

Consumers:
- `canvasSizeMm`: `src/export/export.ts`, `src/ui/SpreadView.tsx`, `src/ui/SpreadStrip.tsx`, `src/ui/TemplatePanel.tsx`.
- `TRIM_W` / `TRIM_H` / `PAGE_W` / `FOLD_X`: `src/model/layout.ts`, `src/model/pages.ts`, `src/export/export.ts`, `src/ui/PreviewMode.tsx`, `src/ui/SettingsDialog.tsx`, `src/ui/SpreadView.tsx`.
- `cellSides`: `src/model/pages.ts`, `src/ui/SpreadView.tsx`.
- `normalizeAlbum`: `loadAlbum` in `src/storage/db.ts` and `parseLayout` in `src/storage/layoutFile.ts`. `readArchive` (`src/storage/archive.ts:390`) calls `parseLayout`, so archives are covered.
- Spread file names: `tests/unit/exportPlan.test.ts`, `tests/e2e/export.spec.ts`, `tests/e2e/zoom-out.spec.ts`.

## Decision Log

- **The ICC profile is built in code, not copied from a file.** The usual `sRGB IEC61966-2.1`
  profile (the HP/Microsoft file in Windows) has no clear redistribution licence, and the
  repository is public. The ICC's own `sRGB2014.icc` has a free licence, but its description is
  not `sRGB IEC61966-2.1`, and Cyfrolab checks that name. So `src/export/icc.ts` builds an ICC
  v2 display profile: description `sRGB IEC61966-2.1`, the sRGB primaries adapted to D50 (the
  same values as the Chrome profile: red 0.43607 0.22249 0.01392, green 0.38515 0.71687 0.09708,
  blue 0.14307 0.06061 0.71410), D50 white point, and a `curv` table of the sRGB transfer
  function in each TRC tag. Rejected: an embedded binary profile from another vendor.
- **The profile segment is replaced, the pixels are not touched.** `setJpegIcc` removes every
  APP2 `ICC_PROFILE` segment and inserts one with the new profile. It does not re-encode.
- **`bleedMm` stays a settings field with the fixed value 3.** Removing it would change every
  geometry function and the layout-file shape for no visible gain. `normalizeAlbum` forces 3,
  and the settings dialog stops showing it (Phase 3).
- **The layout-file `VERSION` does not change.** A file without `format` stays valid and
  `normalizeAlbum` fills it (R-15).
- **New albums also start as Cyfrolab 30×30** (`DEFAULT_SETTINGS`). The brief states this only
  for older albums (R-15). This plan takes the same default for new albums. The person can
  change it on the plan read-back.
- **Q-1 is open. This plan assumes the proposed limits for "own size":** trim width 100–1000 mm,
  trim height 100–500 mm (`CUSTOM_LIMITS`). A value outside the limits is not applied (E-4).
- **A format choice is its own undo step.** The format radio group dispatches with no
  `coalesce` key, so two choices in a row are two undo steps. The two "own size" number inputs
  coalesce per field, as the other number settings do (`src/ui/SettingsDialog.tsx:41-43`).
- **Two more test files in Phase 2 (2026-12-12).** The Phase 2 gate run failed on
  `tests/e2e/crop.spec.ts:37` and `tests/e2e/settings.spec.ts:72`, which hard-code the 600 mm
  trim. The person decided to add both files to Phase 2 and to take their expected values from
  the format geometry. `settings.spec.ts` stays in Phase 3 as well, for the settings dialog tests.
- **Pages are half of the spread.** `pageW = trimW / 2`, and a page region is
  `pageW × trimH` (plus the bleed on each side for "with bleed"). The PrintBook sizes are out
  of scope.

## Phases

### Phase 1: Print-ready export files

**Satisfies:** R-10, R-12, R-13 · changes C-31 (file name only)

**Goal:** Every exported JPEG carries the `sRGB IEC61966-2.1` profile and 300 DPI, and spread
files are named `spreads/01.jpg`, `spreads/02.jpg`, ….

**Files:**
- `src/export/icc.ts` (new)
- `src/export/jpeg.ts` (modify)
- `src/export/render.ts` (modify)
- `src/export/export.ts` (modify)
- `tests/unit/icc.test.ts` (new)
- `tests/unit/jpeg.test.ts` (modify)
- `tests/unit/exportPlan.test.ts` (modify)
- `tests/e2e/export.spec.ts` (modify)
- `tests/e2e/zoom-out.spec.ts` (modify)

**Contracts:**
```ts
export function srgbProfile(): Uint8Array<ArrayBuffer>;
export function setJpegIcc(bytes: Uint8Array, profile: Uint8Array): Uint8Array<ArrayBuffer>;
```

**Steps:**
1. `src/export/icc.ts`: build the ICC v2 profile in the Decision Log: header (size, `acsp`,
   class `mntr`, colour space `RGB `, PCS `XYZ `, version 2.1), and tags `desc`, `cprt`, `wtpt`,
   `rXYZ`, `gXYZ`, `bXYZ`, `rTRC`, `gTRC`, `bTRC`. Build it once and keep the bytes.
2. `src/export/jpeg.ts`: add `setJpegIcc`. It removes each APP2 segment whose payload starts
   with `ICC_PROFILE\0`, and inserts one APP2 segment (sequence 1 of 1) after the JFIF APP0
   segment, or after SOI when there is no APP0. All other segments and the scan data stay
   byte for byte. The input is not changed.
3. `src/export/render.ts`: apply `setJpegIcc(…, srgbProfile())` together with `setJpegDpi` in
   the one post-step at `src/export/render.ts:83-84`. Both encoder paths (`convertToBlob` and
   `toBlob`) reach it (E-7).
4. `src/export/export.ts:29`: name spread jobs `spreads/${pad(i + 1, 2)}.jpg`.
5. Tests: `icc.test.ts` parses the header and the tag table and checks the description text,
   the version, the declared size and the XYZ values. `jpeg.test.ts` checks that a JPEG with a
   Chrome-style ICC segment comes out with exactly one ICC segment holding the new profile,
   with the scan data unchanged, and that the result still passes `setJpegDpi`.
   `exportPlan.test.ts` and the two e2e specs use the new file names. `export.spec.ts` reads the
   ICC description from an exported spread and from an exported page.

**Completion Criterion:** `npm run typecheck` exits 0. `npm test && npm run e2e` exits 0. The
e2e export test finds `spreads/01.jpg`, and no `spreads/spread-01.jpg`, in the ZIP. Both a
spread and a page file hold an ICC profile whose description is `sRGB IEC61966-2.1`, and JFIF
density 300×300 dpi.

### Phase 2: Book format in the album model

**Depends on:** Phase 1

**Satisfies:** R-2, R-4, R-5, R-6, R-7, R-9, R-11, R-14, R-15, R-16 · changes C-2, C-31, C-32

**Goal:** The album settings hold a book format. All geometry, the editor, the preview, the
guides, the warnings and the export use it. Older albums, layout files and archives open as
Cyfrolab 30×30 with a 3 mm bleed.

**Files:**
- `src/model/types.ts` (modify)
- `src/model/units.ts` (modify)
- `src/model/layout.ts` (modify)
- `src/model/pages.ts` (modify)
- `src/model/album.ts` (modify)
- `src/export/export.ts` (modify)
- `src/storage/db.ts` (modify)
- `src/storage/layoutFile.ts` (modify)
- `src/ui/SpreadView.tsx` (modify)
- `src/ui/PreviewMode.tsx` (modify)
- `src/ui/SpreadStrip.tsx` (modify)
- `src/ui/TemplatePanel.tsx` (modify)
- `src/ui/SettingsDialog.tsx` (modify)
- `tests/unit/units.test.ts` (modify)
- `tests/unit/layout.test.ts` (modify)
- `tests/unit/pages.test.ts` (modify)
- `tests/unit/album.test.ts` (modify)
- `tests/unit/exportPlan.test.ts` (modify)
- `tests/unit/storage.test.ts` (modify)
- `tests/e2e/export.spec.ts` (modify)
- `tests/e2e/spread.spec.ts` (modify)
- `tests/e2e/crop.spec.ts` (modify)
- `tests/e2e/settings.spec.ts` (modify)

**Contracts:** the `types.ts`, `units.ts`, `pages.ts` and `album.ts` parts of *Changed Contracts*.

**Steps:**
1. `src/model/types.ts`: add `FormatId`, `BookFormat` and `AlbumSettings.format`. Set
   `DEFAULT_SETTINGS.format` to Cyfrolab 30×30.
2. `src/model/units.ts`: add `BLEED_MM`, `FORMAT_PRESETS` (the five trim sizes from the brief),
   `CUSTOM_LIMITS` and `geometry`. Change `canvasSizeMm` to take the settings. Remove `TRIM_W`,
   `TRIM_H`, `PAGE_W` and `FOLD_X`.
3. `src/model/layout.ts`: `areas`, `toCanvas` and `guides` read the trim, page and fold from
   `geometry(s)`.
4. `src/model/pages.ts`: `cellSides` takes the settings and reads the fold from `geometry`.
   `printWarnings` passes the settings.
5. `src/model/album.ts`: add `normalizeAlbum`. A missing or malformed `format` becomes
   Cyfrolab 30×30. A preset id gets the preset's trim size. `bleedMm` becomes 3.
6. `src/storage/db.ts` (`loadAlbum`) and `src/storage/layoutFile.ts` (`parseLayout`): return
   the album through `normalizeAlbum`.
7. `src/export/export.ts`: the spread region is the whole canvas from `canvasSizeMm(s)`. A page
   region is `pageW × trimH` from `geometry(s)`, with the bleed added on each side for
   "with bleed", and at `x = pageW` for a right page.
8. `src/ui/SpreadView.tsx`, `src/ui/PreviewMode.tsx`, `src/ui/SpreadStrip.tsx`,
   `src/ui/TemplatePanel.tsx`: take the canvas size, the trim, the fold and the page width from
   `geometry` / `canvasSizeMm(s)`. `SettingsDialog.tsx` takes the page-export label sizes from
   `geometry` (only so it compiles; Phase 3 owns the dialog).
9. Tests:
   - `units.test.ts`: `geometry` of each preset, and that `mmToPx` of each spread file size gives
     the R-9 px values.
   - `layout.test.ts`: full template = `{0, 0, 560, 290}`; guides at 30×30 give trim
     `{3, 3, 554, 284}` and `foldX` 280.
   - `pages.test.ts`: `cellSides` against the 30×30 fold.
   - `album.test.ts`: `normalizeAlbum` fills a missing format, and sets bleed 5 to 3. A format
     change through `updateSettings` keeps every cell's `photoId` and every layout `sizes`
     (R-6). The `effectiveDpi` of a cell changes after 30×30 → 19×19 (R-16).
   - `exportPlan.test.ts`: spread px for all five presets (R-9), and page px with and without
     bleed at 30×30 (R-11).
   - `storage.test.ts`: a layout file with no `format` parses to 30×30. An album round-trips its
     format through `serializeLayout`/`parseLayout` and through the IndexedDB store (R-14).
   - `export.spec.ts`: the default album exports spreads at 6614×3425 px and pages at
     3343×3425 px, and a 23×23 album (set through the dev store hook) at 5563×2882.
   - `spread.spec.ts`: after a format change through the dev store hook, the spread element's
     width/height ratio follows the format, and the fold guide stays at the middle (R-7).
   - `crop.spec.ts` and `settings.spec.ts`: two existing tests hard-code the 600 mm trim (the
     "about 75 dpi" value of `land-1.jpg` on `full`, and `600 + 2 * bleed` as the canvas width).
     Their expected values come from the format geometry. Added on 2026-12-12 after the phase 2
     gate run found them (decision of the person, see the Decision Log).

**Completion Criterion:** `npm run typecheck` exits 0, and `grep -rn "TRIM_W\|TRIM_H\|PAGE_W\|FOLD_X" src`
finds nothing. `npm test && npm run e2e` exits 0, with the R-9 px table, the R-11 page sizes and
the R-15 fill each asserted by a named test.

### Phase 3: Format choice in the settings dialog

**Depends on:** Phase 2

**Satisfies:** R-1, R-3, R-4, R-8, R-11, R-17 · changes C-16 (the bleed field leaves the settings dialog)

**Goal:** The settings dialog shows the six format options and the "own size" inputs. It has no
bleed field, and it labels the page export with the format's px sizes.

**Files:**
- `src/ui/SettingsDialog.tsx` (modify)
- `src/ui/strings.ts` (modify)
- `src/ui/styles.css` (modify)
- `tests/e2e/settings.spec.ts` (modify)

**Steps:**
1. `src/ui/strings.ts`: labels for the format group, the five Cyfrolab options, "own size",
   and the width and height inputs.
2. `src/ui/SettingsDialog.tsx`: add a format radio group (`data-testid="setting-format-<id>"`)
   that dispatches `updateSettings` with the preset's `BookFormat`, with no `coalesce` key.
   "Own size" shows two number inputs (`setting-format-w`, `setting-format-h`), filled with the
   current trim. A value that is empty, not a number, or outside `CUSTOM_LIMITS` is not applied
   (E-4). Remove the `bleedMm` row from `NUMBER_FIELDS`. The page-export labels show the px of
   the format's page with and without bleed.
3. `src/ui/styles.css`: layout for the new group and the two inputs, the same as the existing
   settings groups.
4. `tests/e2e/settings.spec.ts`: the six options exist, and 30×30 is selected on a new album.
   Selecting 23×23 sets `format` in the store and changes the spread aspect. "Own size"
   500×250 sets the trim. An empty value, 0, -5 and 2000 change nothing. One undo after a
   format choice restores the previous format and layout. There is no `setting-bleed` input,
   and the bleed stays 3. The page-export labels show 3343 and 3272 px at 30×30. Replace the
   current bleed test (`tests/e2e/settings.spec.ts:71`).

**Completion Criterion:** `npm run typecheck` exits 0, and `npm test && npm run e2e` exits 0
with the new settings tests. R-17 is a manual check by the person: an export of a 23×23 album
uploads on pro.cyfrolab.com/order/upload with no size error and no colour-profile error.

## Edge Cases

| Brief id | Handled in | How |
|---|---|---|
| E-1 | Phase 2 | Crops stay a centre and a zoom. `clampCrop` (`src/model/crop.ts:33`) already clamps them to the new cell at draw time. A unit test in `album.test.ts` changes the format on a zoomed crop and checks `visiblePart` stays inside the photo. |
| E-2 | Phase 2 | Reflow keeps the `sizes` proportions and has no minimum. A cell under 20 mm still renders and exports. Test: 19×19 with the densest template gives the same cell count. |
| E-3 | Phase 2 | `geometry` does not depend on photos. Test: a format change on a new album with no photos. |
| E-4 | Phase 3 | The dialog applies no value that is empty, not a number, or outside `CUSTOM_LIMITS` (Q-1 assumption). |
| E-5 | Phase 2 | `normalizeAlbum` sets `bleedMm` to 3. |
| E-6 | Phase 2 | `printedPages` does not change. The page regions take their size from `geometry`. `exportPlan.test.ts` covers "single right page" at 30×30. |
| E-7 | Phase 1 | `setJpegIcc` runs in the one post-step after both encoder paths. |

## Not Implemented

- The cover file and the Cyfrolab cover sizes. The export still never includes the cover (C-33).
- The PrintBook page sizes with their uneven bleed.
- Other print services and their presets.
- A bleed other than 3 mm.
- The Cyfrolab barcode field.
- A change to the safe-zone setting or its default.
- A colour conversion of the pixels.
