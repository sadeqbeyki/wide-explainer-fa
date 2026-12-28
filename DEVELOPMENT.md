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
- The source gate stays strict: a figure is only accepted when its exact quote is on the page the check read, or the person confirmed it by hand (`confirm`). **Only the person runs `confirm`** (2026-12-27).
- **The end screen starts with the last paragraph** (row 30); `outro` only lengthens the video after the voice.
- **Ending** (row 94): suggestions over the last paragraph → typed fa+en card, not spoken → logo.
- **Script rhythm** (row 95): narrative map first; over budget means ask, not squeeze.
- **A motif may repeat** in 2 shots, or shots/12 above 40 shots (2026-12-27).

<!-- PENDING:BEGIN -->
## In progress: next chat works on rows 100-102 (nothing changed in code yet)

The owner attaches the 0.12.0 handoff zip and `test.mp3` (the voice sample).
1. **Row 102:** the owner prefers sample B. Proposed: compression off by default (`"compress": true` to turn it on); check whether C's bass impression is measurable. Update SKILL, CHANGELOG, tests.
2. **Row 100:** breaths are audible before sentences and between words. Owner: lower them, or handle them as Claude judges best. Keep quality first; make A/B samples on `test.mp3` and let the owner choose by ear.
3. **Row 101:** explain how to record and export with Audacity 4.0 (format, settings, levels). Verify against current Audacity documentation before naming menus.
4. The owner also asked what differs between the handoff zip and the upload zip (answered: handoff = everything, for development chats; upload = fewer files, for installing on claude.ai; see `scripts/make_upload.py`).

Still waiting: the English sentence of the ending card, soft keyboard sounds or not, Windows test of 0.12.0, one complete video, a real Word draft (row 12), ochre `gold` and brick stardust in `places.js`.

**Owner's rules:** talk in simple Persian. Never change an agreed rule without agreement; adapt whatever the owner sends to the style; ask when unsure. Keep the owner's row numbers; next free row: 103.
<!-- PENDING:END -->

## State (rewritten by `node scripts/wide.mjs handoff --dev [--run-tests] [--note "..."]`)
<!-- STATE:BEGIN -->
_Generated 2026-12-27 17:03 by `node scripts/wide.mjs handoff --dev`._
- Version: **0.12.0** (no git repository here)
- Styles: graphite-sky, midnight-mint, paper-ink, plum-lavender, toolemi-wide
- Tests: passed: `test --dev` on Linux, 2026-12-27 (code unchanged since)
- Open issues (13):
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
- #100 Audible breaths before sentences and between words in the owner's recording (test.mp3): make them quieter or h
- #101 Owner needs a recording and export guide for Audacity 4.0 (format, settings, peak level); the last recording p
- #102 Sound sample chosen: B (no compression) preferred; C sounds a bit bassy and the viewer cannot adjust bass. Com

Latest CHANGELOG entry:
## 0.12.0 — 2026-12-27
- **Sound:** the voice stays at 48 kHz (was 24 kHz); the `tanh` master stage is gone; light 2:1 compression (`"compress": false` turns it off); -14 LUFS with a clean limiter.
- **Ending:** `script.json` `ending` (from `channel.json`): video suggestions → typed two-language card → logo; `finale()`, `endStart()`.
- **Pictures:** `photo()` with zoom and highlight, `script.json` `images`, `tools/paper_shot.mjs`, `references/images.md`.
- **Rules:** narrative rhythm (`references/narrative.md`); log problems at once and hand the file back; ask about installed tools on first use only; suggest a new chat at stage ends.
- The demo film without `ending` draws as before (golden record unchanged).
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
- 2026-12-26: handed over to a new chat: next task is the friend's fix pack (see In progress)
- 2026-12-26: fix pack analysed, table shown to the owner, waiting for approval
- 2026-12-27: 0.11.0: fix pack applied, all tests passed on Linux; waiting for the owner's Windows test
- 2026-12-27: new owner items logged, plan shown, waiting for approval
- 2026-12-27: 0.12.0 released; waiting for the owner's choice of sound sample and Windows test
- 2026-12-27: moving to a new chat: rows 100-102 next (sound sample B, breaths, Audacity guide)
<!-- SESSIONS:END -->
