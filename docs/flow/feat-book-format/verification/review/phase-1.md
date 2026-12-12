# Review: feat-book-format phase 1

_Reviewed 2026-12-12 · 9 files · `df:devflow-reviewer` · verdict at review time: pass_

## Should fix
- `should-fix` — **`tests/unit/jpeg.test.ts:43`** — Every `setJpegIcc` fixture holds only APP0, APP2 `ICC_PROFILE`, DQT and the scan. No fixture has an APP2 segment that is not ICC (for example `MPF\0`), and no fixture has another APPn segment (for example APP1 `Exif\0\0`). The contract says "All other segments ... stay byte for byte", and the order check at `:69` covers only DQT. If the `icc:` predicate at `src/export/jpeg.ts:64` loses its `hasAt(..., ICC_HEADER)` half, every APP2 is deleted, and all five tests still pass. → Add one fixture `SOI, APP0, APP1 Exif, APP2 ICC, APP2 MPF, DQT, SCAN`. Assert that the marker order is `[0xe0, 0xe2(new ICC), 0xe1, 0xe2(MPF), 0xdb]`, and that the APP1 and MPF payloads are equal to the input payloads.

## Suggestions
- **`src/export/jpeg.ts:38`** — The file now has two forms for marker constants. `SOI` and `APP0` (`:4-5`) are `[0xff, xx]` pairs, but `APP2` and `SOS` are only the second byte. Because of this, `:65` has to write `APP0[1]` and `:72` writes a literal `0xff`. → Use one form. For example, add `const APP0_MARKER = APP0[1]`, or make `APP2`/`SOS` pairs and compare them with `hasAt(bytes, i, APP2)`. Then the walker reads one way for every marker.
- **`src/export/icc.ts:134`** — The creation date `[2026, 1, 1, 0, 0, 0]` is a bare literal inside `build()`. The other fixed values of the profile (`DESCRIPTION`, `COPYRIGHT`, `D50`, `TRC_POINTS`) are named constants at the top of the file. → Move it to a constant such as `CREATED`, next to `DESCRIPTION`. Also, `w.zeros(67)` at `:68` is the fixed 67-byte ScriptCode string of `textDescriptionType`. Give it a short comment, as `:64-67` do for their fields.
- **`src/export/jpeg.ts:53`** — The two new error paths have no unit test: `'ICC profile too large for one segment'` (`:53`) and `'Damaged JPEG segment'` (`:60`). `jpeg.test.ts` tests the `Not a JPEG file` path for both functions (`:30`, `:95`), so the file already uses this pattern. → Add two `toThrow` cases: a profile of `0xffff` bytes, and a segment length that points past the end of the input.

## Verifier follow-up
- `src/export/jpeg.ts:76`: `kept[0].start === 2` puts the new ICC segment *before* the JFIF APP0 when the input is `SOI, APP2 ICC, APP0 JFIF, ...`. The removed ICC segment makes APP0 the first kept segment, but its `start` is not 2. The result is `SOI, ICC, APP0`. This contradicts the doc comment at `:47`, and JFIF requires APP0 directly after SOI. Without the `start === 2` term, the result is `SOI, APP0, ICC`. `render.ts:86` does not reach this case today, because `setJpegDpi` always leaves a JFIF APP0 at offset 2 first. No unit test covers this input order, and AC-1.10 drives only browser-encoded files, which always have APP0 first.

## Summary
One should-fix: the `setJpegIcc` tests cannot detect a regression that deletes APP2 or APPn segments that are not ICC. There are three small suggestions on constant naming and on untested error paths. The new `icc.ts` and `setJpegIcc` follow the existing `jpeg.ts` conventions: plain `Error` throws, an input that is not mutated, and `Uint8Array<ArrayBuffer>` returns. The tests compute their expected values independently and do not use the code under test. I read all nine changed files in full, the per-file history of the six modified files, and the unchanged neighbour `src/storage/archive.ts`. I searched `src`, `scripts` and `tests` for byte, ASCII and JPEG-segment helpers and found no existing helper that the phase reimplements. `lessons.mjs match` exited 0: the project has no lessons file, so no lesson fired. A runtime coverage list was given (AC-1.10). No verdict, result or implementer narrative reached me.

## Orchestrator notes

_Added by the `/df:cycle` driver after the phase 1 probe. These notes are not the reviewer's._

- `src/export/jpeg.ts:76` (input `SOI, APP2 ICC, APP0 JFIF`): **nothing has driven it.** The probe result `.devflow/probe/feat-book-format/phase-1.json` has no `checks[]` row and no regression surface with that segment order. AC-1.10 exported browser-encoded files, and those start with APP0. A runtime probe cannot produce this input through the app, so only a unit test in `tests/unit/jpeg.test.ts` can settle it.
