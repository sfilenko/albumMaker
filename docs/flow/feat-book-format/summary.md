---
description: The album has a book format with the Cyfrolab sizes, and the print export writes files that Cyfrolab accepts by size and colour profile
area: ui
paths: ["src/export/export.ts", "src/export/icc.ts", "src/export/jpeg.ts", "src/export/render.ts", "src/model/album.ts", "src/model/layout.ts", "src/model/pages.ts", "src/model/types.ts", "src/model/units.ts", "src/storage/db.ts", "src/storage/layoutFile.ts", "src/ui/PreviewMode.tsx", "src/ui/SettingsDialog.tsx", "src/ui/SpreadStrip.tsx", "src/ui/SpreadView.tsx", "src/ui/TemplatePanel.tsx", "src/ui/strings.ts", "src/ui/styles.css", "tests/e2e/crop.spec.ts", "tests/e2e/export.spec.ts", "tests/e2e/settings.spec.ts", "tests/e2e/spread.spec.ts", "tests/e2e/zoom-out.spec.ts", "tests/unit/album.test.ts", "tests/unit/exportPlan.test.ts", "tests/unit/icc.test.ts", "tests/unit/jpeg.test.ts", "tests/unit/layout.test.ts", "tests/unit/pages.test.ts", "tests/unit/storage.test.ts", "tests/unit/units.test.ts"]
last_verified: d4a2cab54b0bc358536d66db4b5b42e8fd9bf100
---

# feat-book-format

_Archived 2026-12-12 · 3 phases · verification record in `verification/index.md`_

## What shipped

Two Cyfrolab upload errors started this feature. The export wrote 7157×3614 px for a 23×23 book
that needs 5563×2882 px, and each JPEG had the browser's compact profile named "sRGB", which
Cyfrolab refuses. Now the album settings hold a book format: Cyfrolab 30×30, 23×23, 20×30, 29×19,
19×19, or an own size. The trim size is no longer fixed at 600×300 mm. Every spread reflows to the
format, and the export writes the exact Cyfrolab file size in px, with a built-in ICC v2 profile
named `sRGB IEC61966-2.1` and spread files `spreads/01.jpg`, `02.jpg`.

The bleed is fixed at 3 mm. Older albums, layout files and archives open as Cyfrolab 30×30.

## Requirements delivered

All three phase verdicts are `pass`. The feature-wide probe `all.json` is `pass_with_deviation`,
with 9 checks (9 pass, 0 fail).

| Id | Requirement | Phase | Outcome |
|---|---|---|---|
| R-1 | The settings dialog has a book format choice with six options | 3 | delivered |
| R-2 | Each Cyfrolab option sets its trim size | 2 | delivered |
| R-3 | "Own size" takes the trim width and height in mm | 3 | delivered. Its limits are an unconfirmed assumption (Q-1) |
| R-4 | The bleed is 3 mm for every format, with no bleed field | 2, 3 | delivered |
| R-5 | The fold is at half the trim width; a page is half the trim | 2 | delivered |
| R-6 | A format change reflows every spread and keeps photos and proportions | 2 | delivered |
| R-7 | The editor, the preview and the guides show the format | 2 | delivered |
| R-8 | A format change is one undo step | 3 | delivered |
| R-9 | A spread file is the format's Cyfrolab size in px | 2 | delivered |
| R-10 | Spread files are named `spreads/01.jpg`, `02.jpg` | 1 | delivered |
| R-11 | A page file is half of the spread, with or without bleed | 2, 3 | delivered |
| R-12 | Every exported JPEG embeds only the `sRGB IEC61966-2.1` profile | 1 | delivered |
| R-13 | The exported JPEGs carry 300 DPI | 1 | delivered |
| R-14 | The format is saved with the album, the layout file and the archive | 2 | delivered |
| R-15 | An album or file with no format opens as 30×30 with a 3 mm bleed | 2 | delivered |
| R-16 | The dpi and print warnings use the printed size in the format | 2 | delivered |
| R-17 | A 23×23 export uploads to Cyfrolab with no size or profile error | 3 | **not proven**. A manual upload by the person (AC-3.10) has not run |

## What broke along the way

- Phase 2 gate run: two e2e tests outside the plan hard-coded the old 600 mm trim (the "about
  75 dpi" value in `crop.spec.ts`, and `600 + 2 * bleed` in `settings.spec.ts`). The plan had
  listed the source consumers of the constants, not the tests that repeat their numbers. The
  person added both files to phase 2.
- Phase 2 review, must-fix: the shape test could not fail, because the 30×30 and 23×23 canvas
  ratios differ by 0.001 and the tolerance was 0.05. The same flaw sat in contract row AC-2.10 and
  in the own-size ratio check of phase 3. Pick a comparison value that the old state cannot pass.
- Phase 2 review, must-fix: the page-export labels printed `px×px`, which was correct only for
  square pages. Decided for phase 3, where the plan put the dialog.
- Phase 3 review, must-fix: "own size" applied each keystroke, so the in-range prefix of a
  too-large entry was applied (1500 → 150) and the field kept the rejected text. The first fix
  kept a `rejected` state next to a controlled `value`, and the re-render reset the field in the
  middle of typing. An e2e test that typed key by key caught it. The final fix keeps a draft of the
  typed text.
- Phase 1 verifier: the first verdict left out `judged_tree`, and the verification ran again.
- Phase 3 verify: the contract's `source:` line named a path under `.devflow/decisions/`, and the
  guard refused the verifier spawn until the line was changed.
- Feature-wide review: two rules for a valid own size (any size above 0 on load, `CUSTOM_LIMITS`
  in the dialog), the 30×30 default written in two places, and no test at the smallest own size.
  The recurring class of earlier features came back: a value with two copies drifts.
- Feature-wide review, follow-up: a spread width under 140 mm gives `mat` and `solo` a cell of
  negative width. `CUSTOM_LIMITS.w.min` is 100.

## Not implemented

From the brief's Out of Scope:

- the cover file and the Cyfrolab cover sizes
- the PrintBook page sizes with their uneven bleed
- other print services and their presets
- a bleed other than 3 mm
- the Cyfrolab barcode field
- a change to the safe-zone setting or its default
- a colour conversion of the pixels
