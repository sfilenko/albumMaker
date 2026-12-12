---
description: What the project does in the export code area. One row per delivered requirement, with its verdict.
area: export
paths: ["src/export/**"]
last_verified: d4a2cab54b0bc358536d66db4b5b42e8fd9bf100
---

| Id | Capability | Delivered by | Req | Evidence |
|---|---|---|---|---|
| C-32 | Page export with or without bleed | `feat-album-builder` | R-32 | phase-7 `pass` |
| C-33 | The export never includes the cover | `feat-album-builder` | R-33 | phase-7 `pass` |
| C-34 | Export to a folder (Chrome, Edge) or a ZIP | `feat-album-builder` | R-34 | phase-7 `pass` |
| C-35 | The export asks for originals it cannot read | `feat-album-builder` | R-35 | phase-7 `pass` |
| C-36 | Phone note in the export dialog | `feat-album-builder` | R-36 | phase-7 `pass` |
| C-51 | The editor, the preview and the print export show a zoomed-out photo at the same size and place | `feat-photo-zoom-out` | R-7 | phase-1 `pass`, phase-2 `pass` · probe `all.json` `pass` |
| C-78 | A spread file is the format's Cyfrolab size at 300 dpi: 6614×3425, 5563×2882, 4819×3425, 6685×2280, 4406×2280 px | `feat-book-format` | R-9 | phase-2 `pass` · probe `all.json` `pass_with_deviation` |
| C-79 | Spread files are named `spreads/01.jpg`, `spreads/02.jpg`, in book order | `feat-book-format` | R-10 | phase-1 `pass` · probe `all.json` `pass_with_deviation` |
| C-80 | A page file is half of the spread, plus 3 mm on each side with bleed; the settings labels show its px | `feat-book-format` | R-11 | phase-2 `pass`, phase-3 `pass` · probe `all.json` `pass_with_deviation` |
| C-81 | Every exported JPEG embeds one ICC profile, described `sRGB IEC61966-2.1`, built in code; the pixels are not changed | `feat-book-format` | R-12 | phase-1 `pass` · probe `all.json` `pass_with_deviation` |
| C-82 | The exported JPEGs carry 300 dpi | `feat-book-format` | R-13 | phase-1 `pass` · probe `all.json` `pass_with_deviation` |
| C-86 | A 23×23 export uploads to Cyfrolab with no size or colour-profile error | `feat-book-format` | R-17 | **unproven**: manual row AC-3.10 not run; phase-3 `pass` on static evidence only |
