# Developing this skill (read this first in a chat whose job is the skill itself, not a video)

This file lets a NEW chat continue the development with no memory of earlier ones. Everything that matters is in this folder: this file, `references/known-issues.md` (the problem log), `CHANGELOG.md`, `TESTING.md` and the tests.

## Language and people
- Talk to the owner in **Persian**; write files (code, docs, commit messages) in English unless a file is Persian by nature (script text, SKILL.md examples).
- The owner is not a programmer by trade: explain what was found, what will be done and why, and **say before a big job what it involves**. Never claim something works unless it was run; say what was and was not tested.

## The development cycle (how the owner works)
1. A version is released as a zip (+ `COMMIT_MESSAGE.txt`). The owner commits it to git.
2. The owner **tests it in a separate copy on their own PC** (Windows, PowerShell), makes videos with it, and logs every problem in that copy's `references/known-issues.md`. That copy can drift from the released version (field fixes, helpers written inside a project).
3. The owner uploads the issue log (and, when needed, the tested copy as `.zip`/`.rar` and the project folder). **Read them first, compare, then say what has to be done before doing it.**
4. Claude merges and fixes, runs the tests, publishes the next version. Repeat.

Rules of that cycle:
- The owner's issue numbers are theirs: never renumber them. Claude's own rows get the next free numbers; if both sides added rows meanwhile, renumber Claude's.
- To see what the tested copy changed, diff it against the released version of the same number (`git diff v0.x.y`, or `diff -rq`), not against the newest. Changes found only there are field fixes: merge them, do not overwrite them.
- Anything built inside a video project (`src/shots.js` helpers) that is general belongs in `engine/src/library/` (`node scripts/wide.mjs promote`); content-specific helpers stay in the project.
- Every release has: version in `skill.config.json`, an entry in `CHANGELOG.md`, `TESTING.md` rewritten for that version (what is new to test, what has only been tested on Linux), updated `known-issues.md`, a `COMMIT_MESSAGE.txt`, and a green `node scripts/wide.mjs test --dev`.

## Environment facts (Claude's sandbox) that cost time before
- **A Chromium IS installed** (`/opt/pw-browsers/chromium-*/chrome-linux64/chrome`); `scripts/ensure_chrome.mjs` finds it (or set `CHROME`). Do not say there is no Chrome: check `PLAYWRIGHT_BROWSERS_PATH` first. ffmpeg is installed. Playwright is in `/opt/npm-tools`.
- A command may run at most ~300 s and **background processes die when the call returns**: start a local server and use it in the SAME call (the tests use in-process servers). `selftest` takes ~40 s per style.
- Bash has **no internet**; `web_search` / `web_fetch` do (use them for facts like winget package ids; they were verified for Node, ffmpeg, Python, Chrome, Git).
- Output of `cut -c` / `head -c` splits UTF-8: use Python to print Persian text. Tool output is JSON-escaped, so one backslash is shown as two.
- Archives: `python3 scripts/dev/extract_archive.py <file.rar|zip|7z> <dest>` (libarchive; no unrar needed).
- Files the owner uploads are read-only under `/mnt/user-data/uploads`; work in a copy.

## Map of the folder
- `SKILL.md`: the workflow Claude follows when MAKING A VIDEO (stages 0-8). `DEVELOPMENT.md` (this file): developing the skill.
- `engine/`: the shared drawing engine, tools and a demo project (copied into every project by `new`). `engine/src/core/*` (world = tokens and primitives, wide = chapter card / brand mark / source card, variety = layouts and backdrops, captions, timing, render), `engine/src/library/*` (reusable elements, see `references/library.md`), `engine/tools/*` (capture.mjs: check | frames | video | purity ..., mix.py, snap.mjs, variety_lint.mjs), `engine/thumb.html` + `src/thumb.js` (thumbnail), `engine/sheet.html` (style sheet).
- `styles/<id>/`: `theme.js` (palette, tints, fonts, backgrounds, logo kind; everything the engine needs), `style.json`, `STYLE.md`, `style-sheet.png`. The engine never hard-codes a colour, font or brand: use `T.*`, `RGB.*`, `font()`, `THEME`.
- `channel/`: the owner's channel pack (`channel.json`, `brand.md`, `rules/script-rules.md`, `rules/preferences.md`); `examples/toolemi-channel/` is a finished example.
- `scripts/`: `wide.mjs` (the one command line: doctor, setup, styles, new, preview, selftest, thumbnail, handoff, prefer, issue, test, run, py ...), `sources.py` (the source gate: init, check, verify, handoff, confirm, describe), `estimate.py`, `words.py` / `fa_align.py` (timing from the voice), `render_parts.mjs`, `recording_sheet.py`, `silent_titles.py`, `line_ids.py`, `srt.py`, `thumbnail.mjs`, `ensure_chrome.mjs`.
- `references/`: rules and notes (`known-issues.md`, `style-common.md`, `requirements.md`, `thumbnail.md`, `library.md`, `render-free.md`, `persian.md`, `youtube.md`, `budget-flex.md`).
- `tests/`: `node scripts/wide.mjs test` (static, engine for every style, Python units incl. the source gate against a local web server) and `test --dev` (adds the golden drawing hash of the default style and browser tests: selftest of every style, text safety, purity, long chapter titles, thumbnail).

## How to ...
- **Add a style:** copy a folder in `styles/`, edit `theme.js` (token names are ROLES: `amber*` = the one accent, `brick` = clue/rejection), write `style.json` + `STYLE.md`, run `node scripts/wide.mjs styles --check` (tokens + WCAG contrast), then `preview <id>` and LOOK at the sheet. A node-only smoke test cannot see browser-only files (`sheet.js`, `main.js`, `thumb.js`).
- **Change the engine:** the default style must keep drawing the same: `node scripts/wide.mjs test --dev` compares a golden hash; if the change is intended run `test --update-golden` and say so in CHANGELOG.
- **Add a command:** in `scripts/wide.mjs` (header comment + dispatcher at the bottom), document it in SKILL.md, add a test.
- **Add a library element:** write it from `engine/src/library/_template.js`, use tokens only, add a row to `references/library.md`.

## Decisions already taken (do not reopen without a reason)
- **Themes only change tokens** (dark-world palettes, 4 built-in logo marks, bundled OFL fonts). A truly different visual language (light-first, photo-based) needs engine work, not a theme.
- **No node-canvas renderer.** The frames are drawn by Chrome/Edge (the owner has one; the sandbox has one). `render_check_node.mjs` of lie-1 depended on a sandbox path and was not adopted.
- **The thumbnail is drawn by the kit in Chrome** (`thumb.html`), the picture comes from an image model WITHOUT text: models break Persian text, and Pillow's Persian shaping depends on libraqm/fribidi being present.
- **MIT** for the code (the owner can sell separately-licensed packs; fonts keep their OFL).
- The source gate stays strict: a figure is only accepted when its exact quote is on the page the check read, or the person confirmed it by hand (`confirm`).

<!-- PENDING:BEGIN -->
## In progress: 0.10.1, one full video left

State: 0.10.1: at most 200 files for claude.ai (upload zip: `python scripts/make_upload.py`). 0.10.0 built 2026-12-26 (icon colour rule fixed, places added). 0.9.0 was built 2026-12-25 (tested on Linux only): the owner found 0.8.0 short of symbols and supplied a 125-icon pack, now imported (`references/pack.md`). Not yet run on Windows: claims gate, `import_docx`, 0.6.2 wrappers, 0.7.0 cast, 0.8.0 ink style, 0.9.0 pack and `import_icons.py`.

Done: cast and icons (0.7.0); style **paper-ink** with its ink kit (agreed: ink on cream, brick-red accent, faceless line people, tiny silhouettes for solitude, a little wash). Waiting for the owner's opinion on the look.

To do:
1. **One complete video** made with the skill. Needed from the owner: channel name, topic and draft (a real `.docx` also closes row 12), sources, voice recording or captions-only. The demos in `examples/` are not this video.

**Owner's rule (2026-12-26):** never change an agreed rule without agreement; adapt whatever the owner sends to the style; ask when unsure. To confirm: the ochre `gold` for light and flame, and brick stardust.

Open rows: see `references/known-issues.md` (12 waits for the real draft). Next free row: 78. Keep the owner's row numbers.
<!-- PENDING:END -->

## State (rewritten by `node scripts/wide.mjs handoff --dev [--run-tests] [--note "..."]`)
<!-- STATE:BEGIN -->
_Generated 2026-12-26 04:03 by `node scripts/wide.mjs handoff --dev`._
- Version: **0.10.1**; git HEAD 73fb2d9, 46 uncommitted file(s)
- Styles: graphite-sky, midnight-mint, paper-ink, plum-lavender, toolemi-wide
- Tests: TESTS PASSED (default suites)
- Open issues (10):
- #4 GitHub Actions render workflow (`.github/workflows/render.yml`)
- #8 Full chain with a voice recording on a fresh Windows PC
- #9 Photos / logos
- #10 End screen is a placeholder layout
- #12 No importer from a Word draft (`.docx` with scene labels, pause marks, on-screen notes) into `script.json`; st
- #24 `spoken_diff.txt` can flag words as "not said" that were said when the recognizer loops on a segment
- #36 Extends #18: in lie-1, `verify` reported NOT found for quotes that were on the PMC page (gl2320, gl6366, gl51,
- #47 Extends #24: when the recognizer loops on a segment, the last words of the sentence can be lost and the aligne
- #70 In the demo project (shot S04, about 18 s) the source card «مؤسسه‌ی الف» covers the label «موافق» under the 60
- #72 0.5.0 changes (render_parts checks, thumbnail tool, text safety, `run` inside a project, `wide.cmd`, `conclusi

Latest CHANGELOG entry:
## 0.10.1 — 2026-12-26
- **Fixed:** the skill could not be uploaded to claude.ai (more than 200 files). The 125 SVG files are now one file, `assets/ink-icons.json`; the drawings are unchanged.
- `scripts/make_upload.py` makes the upload zip (SKILL.md at the top, no `.git`, file limit checked).
<!-- STATE:END -->

## Session notes (newest last; add with `handoff --dev --note "..."`)
<!-- SESSIONS:BEGIN -->
- (none yet)
- 2026-12-22: 0.5.0 built: merge of the owner's tested copy, thumbnail tool, tests, hand-off
- 2026-12-23: Chat 1 ended at ~75%: see «In progress» above; the owner moves to a new chat.
- 2026-12-24: 0.5.0 released: all tests (static, engine+golden, 11 Python, 9 browser) passed on Linux; fixed run capture/variety_lint using the kit demo (row 73)
- 2026-12-24: 0.6.0: claims gate (row 11), import_docx (row 12, waits for a real draft)
- 2026-12-24: 0.6.1: verify page cache + HAND, S07 heading (rows 74-76); waiting for owner: a real Word draft (row 12)
- 2026-12-24: owner's local clone is the source of truth; next chat: icon/character pack, then one full video
- 2026-12-24: next chat: icon/character pack, then one full video
- 2026-12-25: 0.7.0: cute cast and Toolemi icons built; waiting for the owner's opinion, then one full video
- 2026-12-25: 0.8.0: paper-ink style built; waiting for the owner's opinion, then one full video
- 2026-12-26: 0.10.0: colour rule fixed, places added; the owner is about to test on Windows
- 2026-12-26: 0.10.1: under the 200-file limit; the owner is uploading to claude.ai
<!-- SESSIONS:END -->
