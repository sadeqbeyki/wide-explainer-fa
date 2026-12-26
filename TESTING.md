# What to test in 0.5.0 (Windows, PowerShell)

Everything in this release was run **on Linux only** (Claude's sandbox, headless Chromium). Nothing was run on Windows, on a real journal website, on GitHub, or with a real voice.

Set the two folders first, in your test copy:
```powershell
$kit = "C:\path\to\wide-explainer-fa"
cd $kit
```

| # | run | expected |
|---|---|---|
| 1 | `node scripts/wide.mjs doctor` | every required line says `ok` |
| 2 | `node scripts/wide.mjs setup` then `node scripts/wide.mjs selftest` | `SELFTEST PASSED` |
| 3 | `node scripts/wide.mjs new test05 --style toolemi-wide` then `cd $HOME\wide-explainer-videos\test05` | the folder holds `wide.cmd` |
| 4 | `.\wide.cmd py estimate .` then `.\wide.cmd run capture check` | `CHECK OK`, and the shot list is the one of THIS project |
| 5 | `.\wide.cmd run capture frames review/full "1.2,8.4"` and `.\wide.cmd run capture frames` | two JPEGs; then the usage line |
| 6 | `.\wide.cmd thumbnail .` and open `renders\thumbnail-small.png` | the Persian title is in the right order and readable |
| 7 | `.\wide.cmd py mix .` (after `.\wide.cmd run capture cues`) | `data\mix.wav` |
| 8 | `.\wide.cmd run render_parts . renders/t.mp4 --draft --to 50` twice | second run: `0 to render`, ends with «matches the audio» |
| 9 | add an empty line to `src\shots.js`, run step 8 again | the parts are rendered again |
| 10 | on a real project: `.\wide.cmd py sources verify .` then `.\wide.cmd py sources handoff .` | real pages (PMC, doi.org); log any page that fails although the quote is on it (row 36) |

Also new, to try on your next video: `describe --compact`, `handoff`, `prefer "<rule>"`, `issue add`.

On your lie-1 project: it keeps its own copy of `tools/` and `src/core/`, so it does not get these engine changes. Start the next video with `new`.

Log every problem with `.\wide.cmd issue add "<what happened>" --status "open"`.

## New in 0.6.0 (after the 0.5.0 table; Linux only)

| # | run | expected |
|---|---|---|
| 11 | in a new project: `.\wide.cmd py import_docx "C:\path\draft.docx" .` | `data\import_report.md`: nothing spoken is listed as a direction, and the other way round |
| 12 | the same with `--apply`, then `.\wide.cmd py estimate .` | your text in `script.json`; the old file kept as `script.before-import.json` |
| 13 | give one real source a `claims` list, then `.\wide.cmd py sources verify .`, `check .`, `claims .` | claim sentences found; changing the group wording in the line makes `check` fail |

## New in 0.7.0 (Linux only)

| # | run | expected |
|---|---|---|
| 14 | in the skill folder: `node scripts/wide.mjs cast toolemi-wide --out $HOME\cast-preview` | five PNG files: people, faces, icons, props, paper |
| 15 | the steps in `examples\cast-demo\README.md` | a short video with the characters and captions |

## New in 0.8.0 (Linux only)

| # | run | expected |
|---|---|---|
| 16 | `node scripts/wide.mjs cast paper-ink --out $HOME\ink-preview` | six PNG files: people, nature, philosophy, psychology, sociology, politics |
| 17 | the steps in `examples\ink-demo\README.md` | a short paper-and-ink video with captions |

## New in 0.9.0 (Linux only)

| # | run | expected |
|---|---|---|
| 18 | `node scripts/wide.mjs cast paper-ink --out $HOME\ink-preview` | twelve PNG files, six of them `pack-*` |
| 19 | `python scripts/import_icons.py` (rebuilds from the one file) | «125 icons -> …», and `git diff` shows no change |

## New in 0.10.0 (Linux only)

| # | run | expected |
|---|---|---|
| 20 | the steps in `examples\places-demo\README.md` | about 21 s: a quill draws home, city, sea, forest; icons in one colour each |

## New in 0.10.1

| # | run | expected |
|---|---|---|
| 21 | `python scripts/make_upload.py`, then upload that zip in claude.ai | fewer than 200 files; the skill is accepted |
