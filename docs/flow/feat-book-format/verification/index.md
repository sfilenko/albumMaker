# feat-book-format — verification record

Archived 2026-12-12 · git mode · branch `main` · 3 phases

| Phase | Base | Verdict | Blockers | Probe | Review | Unproven |
|---|---|---|---|---|---|---|
| 1 Print-ready export files | `d4a2cab` | pass | — | pass · proven by `all.json` | 0 must-fix, 1 should-fix, 3 suggestions | — |
| 2 Book format in the album model | `934f3df` | pass (delta, after a review fix) | — | pass · proven by `all.json` | 2 must-fix: 1 fixed, 1 decided (fixed in phase 3); 3 should-fix, 4 suggestions | — |
| 3 Format choice in the settings dialog | `e48865d` | pass (delta, after a review fix) | — | pass_with_deviation | 1 must-fix fixed, 2 should-fix, 4 suggestions | AC-3.10 manual, not run (R-17) |

The bases of phases 2 and 3 (`934f3df`, `e48865d`) are snapshot commits that `state.mjs begin`
made of the dirty tree. So the work of the earlier phases is in each base. All work of this
feature was uncommitted when the verdicts ran.

Phase 1 verifier: the first run left out the `judged_tree` field, and the verification ran a
second time with that correction only (attempt 2, `pass`).

Feature-wide review (`review/review-all.md`): 0 must-fix, 3 should-fix, 8 suggestions, 1
verifier follow-up. Nobody acted on them before the archive.

Feature-wide probe (`probe/all.json`): `pass_with_deviation`, `blocks: false`, 9 checks
(9 pass, 0 fail, 0 carried), 5 regression surfaces, 0 tripwire hits, 1 deviation.

Feature check (`/df:check`, final tree): build 0 · typecheck 0 · lint none · test 0. The static
rows of all three phases (13) pass on the final tree, and the tree did not change during the run.
The brief join found 17 of 17 `R-n` and 7 of 7 `E-n` claimed by a phase. Each contract row has
an owner.

## Plan changes during the feature

- **Phase 2 gained two test files (2026-12-12).** The phase 2 gate run failed on
  `tests/e2e/crop.spec.ts:37` and `tests/e2e/settings.spec.ts:72`, which hard-coded the 600 mm
  trim. The person decided to add both files to phase 2. The plan's Decision Log records it.

## Overrides

None. No verdict of this feature has an override.

## Decided

From `./decisions/`:

- **Phase 2 · review must-fix `src/ui/SettingsDialog.tsx:53`** (the page-export labels showed a
  square size) — decided 2026-12-12: "Виправити у фазі 3 (рішення користувача 2026-12-12): за
  планом підписи експорту сторінок і strings.ts належать фазі 3, її крок 2 переписує їх на
  ширину × висоту." Phase 3 fixed it: the labels show 3343×3425 and 3272×3354 px (AC-3.9).

## Review fixes

- **Phase 2 · `tests/e2e/spread.spec.ts:89`** — the shape test compared 30×30 (1.931) with
  23×23 (1.930) at a tolerance of 0.05, so it could not fail. It now uses 20×30 (1.41).
- **Phase 3 · `src/ui/SettingsDialog.tsx:78`** — "own size" applied the in-range prefix of a
  too-large entry (1500 typed key by key applied 150) and kept the rejected text. The field now
  keeps a draft, shows `aria-invalid`, shows the applied size on blur, and its label names the
  limits.

## Probe deviations

- **`probe/all.json`, AC-3.9**: AC-3.9 reused the visit of AC-3.5, because both rows have the
  same `given` and `when`. Its evidence files are copies of the AC-3.5 files.
- **`probe/phase-3.json`, AC-3.10**: not run. It is a manual row.
- **`probe/phase-3.json`, AC-3.9**: read in the same page load as AC-3.5.
- **`probe/phase-1.json`, AC-1.10**: the screenshot that the row names was deleted after the run,
  by the project rule that the public repository keeps no screenshots.

## Not proven at runtime

- **AC-3.10 (R-17, manual, not blocking)**: an export of a 23×23 album uploads to Cyfrolab with no
  size error and no colour-profile error. It needs the person's Cyfrolab login. Nobody ran it.
  The profile was checked with exiftool (`Validate: OK`) and LittleCMS, but only Cyfrolab can say
  whether it accepts the profile.
- The 19×19, 29×19 and 20×30 formats got the editor shape and cell checks only. No probe
  exported them. Unit tests check their export pixel sizes.
- The probes drove desktop Chromium. Mobile WebKit ran only through the e2e specs.

## Open questions

- **Q-1 of the brief**: the limits of "own size". The plan assumed width 100–1000 mm and height
  100–500 mm, and the person did not confirm them. The feature-wide review found that a spread
  width under 140 mm gives the `mat` and `solo` templates a cell of negative width (35 mm pad on
  each side of a page), so the photo disappears. No runtime check drives it.

## Evidence

The probe results cite their evidence as `.devflow/evidence/feat-book-format/<name>` — the path it
was written to. That directory is gone; **the files are in `./evidence/` here, under the same
basename.** The feature-wide run is in `./evidence/all-20261212T145820Z/`. Read a citation's
filename, not its directory.

Moved and **not committed**: 20 evidence files (0.4 MB): 11 logs, 5 PNG files, 1 JSON file and
3 Markdown files. Each one is in `.devflow/evidence-archive/feat-book-format/` on the machine that
ran the archive. No network logs were captured, and no file was discarded.

After the archive, the PNG screenshots and the exported ZIP files were deleted from `./evidence/`,
by the project rule that the public repository keeps no screenshots. The text logs stay.
`./evidence-index.md` lists every evidence file with its sha256.
