# Brief: book-format

_Created: 2026-12-12_

## Goal

The person picks the book format of an album, and the print export writes spread files that the
Cyfrolab upload page (pro.cyfrolab.com) accepts without a size or colour-profile error.

## Context

Two upload errors from Cyfrolab started this feature, on an export of 21 spreads:

1. "Неправильний кольоровий профіль. Підтримується тільки sRGB IEC61966, файл містить профіль sRGB."
   Every exported JPEG embeds the compact Chrome/Skia profile: description `sRGB`, copyright
   `Google Inc. 2016`, ICC version 4.3. The browser adds it in `canvas.convertToBlob` /
   `canvas.toBlob` (`src/export/render.ts:15`, `src/export/render.ts:24`). The only post-step is
   `setJpegDpi` (`src/export/render.ts:84`), which sets 300 DPI and does not touch the profile.
   Cyfrolab's requirements page says: "RGB, профіль sRGB IEC61966".
2. "Неправильні розміри зображення. Очікувалось: 5563x2882 пікс. Отримано: 7157x3614 пікс."
   The trim size is hard-coded: `TRIM_W = 600`, `TRIM_H = 300`, `PAGE_W = 300`, `FOLD_X = 300`
   (`src/model/units.ts:5-8`). With the 3 mm bleed default (`src/model/types.ts:67`) the spread
   file is 606×306 mm = 7157×3614 px. 5563×2882 px is the Cyfrolab 23×23 spread file.

Cyfrolab sizes, read from `pro.cyfrolab.com/photobooks/<product>/<size>` on 2026-12-12 (same for
PhotoBook, UniBook, UniBook Light, SlimBook, BamBook, IceBook, ZenBook; 300 dpi):

| Format | Spread file | Finished spread (trim) |
|---|---|---|
| 30×30 | 560×290 mm = 6614×3425 px | 554×284 mm |
| 23×23 | 471×244 mm = 5563×2882 px | 465×238 mm |
| 20×30 | 408×290 mm = 4819×3425 px | 402×284 mm |
| 29×19 | 566×193 mm = 6685×2280 px | 560×187 mm |
| 19×19 | 373×193 mm = 4406×2280 px | 367×187 mm |

The pages give no bleed number. Every file is 6 mm larger than its trim, so the bleed is 3 mm per
side (derived). The risk zone is "5 мм після Зони обрізу". Spread files must be named `01.jpg`,
`02.jpg`, … with no spaces.

Reading the code found more than the two symptoms:

- The page export assumes square pages: `PAGE_W` is both the width and the height of a page
  region (`src/export/export.ts:36-37`), and the settings dialog labels use `mmToPx(PAGE_W)`
  for both (`src/ui/SettingsDialog.tsx:52-53`). Cyfrolab pages are not square (30×30 → 277×284 mm).
- Seven files read the constants: `src/model/layout.ts`, `src/model/pages.ts`,
  `src/export/export.ts`, `src/ui/PreviewMode.tsx`, `src/ui/SettingsDialog.tsx`,
  `src/ui/SpreadView.tsx`, `src/model/units.ts`.
- Layout trees split by proportions (`sizes`, `src/model/layout.ts:35-40`), so a new trim size
  reflows the cells. Crops are a centre and a zoom (`src/model/crop.ts:33`).
- Nothing fills in a missing settings field when an older album, layout file or archive loads
  (`DEFAULT_SETTINGS` is used only in `src/model/album.ts:50`).
- Spread files are named `spreads/spread-NN.jpg` (`src/export/export.ts:29`).

This feature replaces shipped capabilities. The person decided this in the interview:
- C-2 "600×300 mm trim spread of two 300×300 mm pages, fold at 300 mm" (`feat-album-builder`,
  phase-1 `pass`) is replaced by R-1 to R-5.
- C-31 "Spread export at 7157×3614 px" (`feat-album-builder`, phase-7 `pass`) is replaced by R-9.
- C-32 "Page export with or without bleed" (`feat-album-builder`, phase-7 `pass`) stays, with
  the page size from R-11.

## Requirements

| Id | Requirement | How it will be observed |
|---|---|---|
| R-1 | The settings dialog has a book format choice with six options: Cyfrolab 30×30, 23×23, 20×30, 29×19, 19×19, and "own size". | Open the settings dialog: the six options are there, and the album's current format is selected. |
| R-2 | Each Cyfrolab option sets the trim (finished spread) size from the Context table: 554×284, 465×238, 402×284, 560×187, 367×187 mm. | Select each option; the editor canvas, the guides and the export plan use that trim size. |
| R-3 | "Own size" takes the trim width and height of the spread in mm. | Select "own size", type 500×250; the spread trim becomes 500×250 mm. |
| R-4 | The bleed is 3 mm for every format, and the settings dialog no longer has a bleed field. | The settings dialog has no bleed input; every export file is the trim size plus 3 mm on each side. |
| R-5 | The fold is at half of the trim width, and each page is half of the trim width by the trim height. | 30×30: the fold guide is at 277 mm from the trim edge; pages are 277×284 mm. |
| R-6 | A format change reflows every spread to the new size: every cell keeps its photo, and the layout keeps its proportions. | Change 30×30 → 23×23 on an album with photos: no cell becomes empty, and the cells keep their relative sizes. |
| R-7 | The editor, the full-screen preview and the guides (trim, bleed, safe zone, fold) show the selected format. | Change the format; the spread on screen changes its aspect ratio, and the fold guide stays in the middle. |
| R-8 | A format change is one undo step. | Change the format, press undo once: the previous format and layout come back. |
| R-9 | A spread export file is exactly the format's spread file size in px at 300 DPI. | 23×23 → 5563×2882 px; 30×30 → 6614×3425 px; 20×30 → 4819×3425; 29×19 → 6685×2280; 19×19 → 4406×2280. |
| R-10 | Spread files are named `spreads/01.jpg`, `spreads/02.jpg`, … in book order. | Export: the `spreads/` folder (or the ZIP) holds `01.jpg` … `NN.jpg`, and no `spread-NN.jpg`. |
| R-11 | A page export file is half of the spread: (trim width / 2) × trim height, plus 3 mm on each side when the page export is "with bleed". | 30×30 with bleed: a page file is 283×290 mm = 3343×3425 px; without bleed: 277×284 mm = 3272×3354 px. The settings dialog labels show these px sizes. |
| R-12 | Every exported JPEG (spreads and pages) embeds an ICC profile whose description is `sRGB IEC61966-2.1`, and no other ICC profile. | `exiftool -ProfileDescription <file>` prints `sRGB IEC61966-2.1` for every exported file. |
| R-13 | The exported JPEGs still carry 300 DPI. | `exiftool -XResolution -YResolution <file>` prints 300. |
| R-14 | The album's format is saved with the album: after a reload, in a `.album.json` layout file, and in a `.album.zip` archive. | Set 23×23, reload, save and open a layout file and an archive: the format is still 23×23. |
| R-15 | An album, layout file or archive that has no format opens as Cyfrolab 30×30, with a 3 mm bleed. | Open an album made before this feature: the settings dialog shows 30×30, and the spreads have the 554×284 shape. |
| R-16 | The dpi warning and the print warnings use the printed size in the selected format. | Change 30×30 → 19×19: the dpi value of a photo changes with the smaller cell. |
| R-17 | An export of a Cyfrolab 23×23 album uploads to Cyfrolab without the size error and without the colour-profile error. | The person uploads the export on pro.cyfrolab.com/order/upload. Manual check by the person. |

## Out of Scope

- The cover file. The export never includes the cover (C-33), and Cyfrolab cover files have
  their own sizes (608×320 or 621×320 mm). Not part of this feature.
- The PrintBook page sizes. PrintBook uses single page files with an uneven bleed
  (30×30: file 290×290 mm, finished 277×284 mm). R-11 does not copy them.
- Other print services and their presets.
- A bleed other than 3 mm.
- The Cyfrolab barcode field (28×6 mm on the last spread).
- A change to the safe-zone setting or its default (10 mm).
- A colour conversion of the pixels. R-12 changes only the embedded profile.

## Edge Cases

| Id | Case | Expected behaviour |
|---|---|---|
| E-1 | A format change on an album whose cells hold zoomed or moved crops. | Each crop keeps its centre and zoom, clamped to the new cell shape. The photo stays in its cell. |
| E-2 | A format change to a smaller format makes a cell narrower than the minimum cell size (20 mm). | The album still renders and exports; no cell or photo is lost. |
| E-3 | A format change on an empty album, or an album with no photos. | The spreads take the new shape; no error. |
| E-4 | "Own size" with an empty, zero, negative or non-numeric value. | The value is not applied; the previous size stays. |
| E-5 | An older album or file that has a bleed other than 3 mm. | It opens with a 3 mm bleed (R-4, R-15). |
| E-6 | Export with "book start: single right page" and the new format. | Pages and spreads use the new size; the page order does not change. |
| E-7 | The export runs in a browser without `OffscreenCanvas` (the `canvas.toBlob` path, `src/export/render.ts:17-25`). | The file still gets the `sRGB IEC61966-2.1` profile (R-12). |

## Constraints

- Do not change the pixels of the image to fix the profile: replace the profile segment, do not
  re-encode or convert colour.
- The embedded profile description must be exactly `sRGB IEC61966-2.1`; Cyfrolab checks this
  name. A profile file bundled in the app must allow redistribution.
- The repository is public.

## Open Questions

| Id | Question | Blocks |
|---|---|---|
| Q-1 | What are the minimum and maximum trim width and height for "own size"? Proposed: width 100–1000 mm, height 100–500 mm. | R-3, E-4 |
