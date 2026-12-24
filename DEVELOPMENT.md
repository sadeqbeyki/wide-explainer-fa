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
## In progress: nothing
0.5.0 is released (2026-12-24). Wait for the owner's next issue log (their numbers: see `references/known-issues.md`; the next free number is 74).
Open rows to look at next: 11 (claims gate), 12 (.docx importer), 36 and 72 (need the owner's Windows PC and real pages), 70 (demo overlap), 9 (custom logo).
`conclusionCard`, `axis`, `cam`, `dotGrid` are in `engine/src/library/`; `cueGrid` / `cueTable` stay in the lie-1 project on purpose.
<!-- PENDING:END -->

## State (rewritten by `node scripts/wide.mjs handoff --dev [--run-tests] [--note "..."]`)
<!-- STATE:BEGIN -->
_Generated 2026-12-24 07:31 by `node scripts/wide.mjs handoff --dev`._
- Version: **0.5.0** (no git repository here)
- Styles: graphite-sky, midnight-mint, plum-lavender, toolemi-wide
- Tests: TESTS PASSED (default suites)
- Open issues (11):
- #4 GitHub Actions render workflow (`.github/workflows/render.yml`)
- #8 Full chain with a voice recording on a fresh Windows PC
- #9 Photos / logos
- #10 End screen is a placeholder layout
- #11 Gate gap: `sources.py` only gates lines with figures. Descriptive claims (who led the study, which species, wh
- #12 No importer from a Word draft (`.docx` with scene labels, pause marks, on-screen notes) into `script.json`; st
- #24 `spoken_diff.txt` can flag words as "not said" that were said when the recognizer loops on a segment
- #36 Extends #18: in lie-1, `verify` reported NOT found for quotes that were on the PMC page (gl2320, gl6366, gl51,
- #47 Extends #24: when the recognizer loops on a segment, the last words of the sentence can be lost and the aligne
- #70 In the demo project (shot S04, about 18 s) the source card «مؤسسه‌ی الف» covers the label «موافق» under the 60
- #72 0.5.0 changes (render_parts checks, thumbnail tool, text safety, `run` inside a project, `wide.cmd`, `conclusi

Latest CHANGELOG entry:
## 0.5.0 — 2026-12-24
Merge of the owner's tested copy and project (lie-1), and rows 49-62 of the owner's log. Row numbers below are in `references/known-issues.md`.
- **Rendering:** every part carries a signature of the project (src, assets, data, FPS) and is drawn again when it differs; parts are test-decoded; the joined video is compared with the audio (49, 50).
- **Checks:** `capture.mjs check` fails when text leaves the picture, after zoom (53). `frames` prints its usage and accepts times split by PowerShell (57).
- **Thumbnail:** own tool (`thumbnail`, `thumb-prompt`, `thumb.json`), RTL two-colour title, 200 px preview (51, 52, 58-61).
- **Sources:** merged `handoff` / `confirm` / `alt_urls`; year and DOI warnings; `describe --compact` (36, 56).
- **Library:** `axis`, `cam`, `dotGrid`, `conclusionCard` (38, 41, 44, 45).
- **Commands:** `doctor`, `issue add|close|list`, `handoff [--dev]`, `prefer`, `test`, `run`.
- **Fix:** `run capture` / `run variety_lint` from a project checked the skill's demo instead of the project (73).
- **Docs:** which command form to use where, UTF-8 reading in PowerShell, real render times (54, 55, 62).
- **Tests:** `tests/` (static, engine for every style, Python units, browser tests).
- **Fix:** a second `test` run failed on the `__pycache__` the first one had made.
<!-- STATE:END -->

## Session notes (newest last; add with `handoff --dev --note "..."`)
<!-- SESSIONS:BEGIN -->
- (none yet)
- 2026-12-22: 0.5.0 built: merge of the owner's tested copy, thumbnail tool, tests, hand-off
- 2026-12-23: Chat 1 ended at ~75%: see «In progress» above; the owner moves to a new chat.
- 2026-12-24: 0.5.0 released: all tests (static, engine+golden, 11 Python, 9 browser) passed on Linux; fixed run capture/variety_lint using the kit demo (row 73)
<!-- SESSIONS:END -->
