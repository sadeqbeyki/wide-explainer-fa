# Changelog

## 0.14.0 — 2026-12-29
- **Sound:** `words.py --audio` removes noise (DeepFilterNet, 60 Hz high-pass; no EQ, no compressor) when the pauses are noisy; `--clean auto|on|off`. The binary is a separate download. Breaths default 20 dB.
- **Recording:** `references/recording.md` rewritten (Windows, Audacity, before / during / after).
- **Render:** Chrome runs with GPU and accelerated canvas off (black frames on Windows).

## 0.13.0 — 2026-12-27
- **Sound:** breaths between words are turned down by 12 dB (`script.json` `"breaths"`, `0` = off; skipped when room noise is high). Compression is now **off** by default (`"compress": true` turns it on).
- **Recording:** `references/recording.md` (Audacity 4 settings and export).

## 0.12.0 — 2026-12-27
- **Sound:** the voice stays at 48 kHz (was 24 kHz); the `tanh` master stage is gone; light 2:1 compression (`"compress": false` turns it off); -14 LUFS with a clean limiter.
- **Ending:** `script.json` `ending` (from `channel.json`): video suggestions → typed two-language card → logo; `finale()`, `endStart()`.
- **Pictures:** `photo()` with zoom and highlight, `script.json` `images`, `tools/paper_shot.mjs`, `references/images.md`.
- **Rules:** narrative rhythm (`references/narrative.md`); log problems at once and hand the file back; ask about installed tools on first use only; suggest a new chat at stage ends.
- The demo film without `ending` draws as before (golden record unchanged).

## 0.11.0 — 2026-12-27
From a fix pack made with an older version (0.3.x); only what was still missing here.
- **Voice:** loud recordings are no longer clipped (`data/narration_clean.wav` for the soundtrack, a peak limiter in `mix.py`); `outro` works with a recording; a warning when a chapter title was probably not read; a replaced recording is transcribed again; recognition leaves one core free (`WIDE_THREADS`).
- **Picture:** `stamp()` fits its text (short stamps unchanged); the last caption closes after its sentence; thumbnail layout `"side"` (`artStyle`: `frame` | `mist`).
- **Tools:** `audio_check.py`; `run-job.cmd` in new projects; `--from` / `--note-file` for Persian text; `describe` prints the size of the sources block; `variety_lint` allows shots/12 uses of a motif above 40 shots.
- **Rules:** Claude never runs `sources confirm`; ask whether chapter titles are read; no Persian inside shell commands; keep line endings; title ≤ 60 and description ≤ 5000 characters.
- `youtube.md` now points to `thumbnail.md`. The default style draws as before (golden record unchanged).

## 0.10.1 — 2026-12-26
- **Fixed:** the skill could not be uploaded to claude.ai (more than 200 files). The 125 SVG files are now one file, `assets/ink-icons.json`; the drawings are unchanged.
- `scripts/make_upload.py` makes the upload zip (SKILL.md at the top, no `.git`, file limit checked).
## 0.10.0 — 2026-12-26
- **Fixed:** 0.9.0 showed the icon pack's own mixed colours, against the agreed one-accent rule. Now one colour per icon: natural colour from the style's palette, else the accent (subject) or grey (`focus: false`).
- **Places** (`core/places.js`, `references/places.md`): home, city, sea, forest, mountain, room, drawn by a feather quill with stardust, then watercolour. Demo in `examples/places-demo/`.
## 0.9.0 — 2026-12-25
- **Icon pack:** the owner's 125 icons (philosophy, psychology, sociology, politics, biology, video) as `icon(name, …)` (`core/pack.js`); drawn with the ink brush, so they draw themselves and follow the style's colours.
- `scripts/import_icons.py` turns `assets/ink-icons/` (SVG + manifest) into the engine data and the list in `references/pack.md`.
- `paper-ink` has a `gold` token; `wide.mjs cast paper-ink` adds six pack sheets.
## 0.8.0 — 2026-12-25
- **New style `paper-ink`** (کاغذ و مرکب): hand-drawn ink on warm paper, one brick-red accent; paper is the default world, `light: true` is night. From the owner's 73 references.
- **Ink kit** (`core/ink.js`): self-drawing brush lines, faceless line people (12 poses), objects for nature, philosophy, psychology, sociology and politics (`references/ink.md`); sheets via `wide.mjs cast paper-ink`; demo in `examples/ink-demo/`.
- Engine: a theme with `ink: true` draws without glow or mist, with paper grain and watercolour blots, and fades through paper. Other styles draw as before (golden record unchanged).
## 0.7.0 — 2026-12-25
- **Characters:** `figure` / `crowd` (`core/cast.js`), chibi proportions, faces that blink, 24 ready-made people (`core/people.js`). Redrawn from the roles and poses of the owner's Toolemi reels style.
- **Icons:** 27 knowledge icons (`core/icons2.js`) and 8 props (`core/props.js`) from the same style, with pastel fills and optional faces; `sticker` / `twinkle` (`core/cute.js`) give the older icons the same charm. Nothing that existed was removed or redrawn.
- `wide.mjs cast <style>` draws five preview sheets; themes have a `cast` entry (skin, hair, default face); `variety_lint` counts the new drawings; `references/cast.md`; demo in `examples/cast-demo/`.

## 0.6.2 — 2026-12-24
- `wide.cmd` / `wide.ps1` in a project: the «skill folder was not found» hint now works in PowerShell (row 77).

## 0.6.1 — 2026-12-24
From the owner's Windows test of 0.5.0.
- `sources verify` downloads each good page once per run and judges early failures again; hand-confirmed sources print `HAND`, not `FAIL`; no year/DOI warning on a bot-check page; summary line at the end (rows 74, 75).
- Demo shot S07: heading moved away from the top edge (row 76).

## 0.6.0 — 2026-12-24
- **Claims gate (row 11):** sources carry `claims` (who / what / where / group / denominator) with their own sentence from the source; `check` fails on a claim not said as sourced, a figure said without its group or denominator, or a sentence not found; `confirm <proj> s1:who`; `sources.py claims` writes a line-by-line review sheet. It matches wordings, not meaning. Old `sources.json` files only get a warning unless `requireClaims` is true.
- **Word importer (row 12):** `py import_docx <draft.docx> <proj> [--apply]` splits speech from scene labels, notes and pauses, and lists everything not spoken. Tested on generated files only.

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

## 0.4.0 — 2026-12-13
- **Before anything else:** `wide.mjs doctor` (what is installed + exact PowerShell/brew/apt line and link for what is missing), `references/requirements.md`, and SKILL.md asks the person first. Project wrappers `wide.cmd` / `wide.ps1` / `wide.sh`; `py` takes script names.
- **Problem log:** `wide.mjs issue add|list`, with the rule to log every new problem at once and read the open ones first.
- **Recording pack:** `recording_sheet.py` (teleprompter HTML + printable md with every pause); SKILL.md stops before the first render until the recording is handed in.
- **Sources:** `verify` reads pages three ways, explains near misses, uses browser-like headers and falls back to headless Chrome; `say` may be a list.
- `silent_titles.py` also handles «نتیجه‌گیری فصل N» and other title lines; `layout('dots', n)` for any number of items; `capture.mjs purity`; `snap.mjs` exits 1 when a page fails.
- **From the owner's own issue log:** `chapterCard` wraps long titles (up to 3 lines, 104→56 px, cut with «…») and the chapter marker is clipped (this was the «chapter title falls on the rest» bug, reproduced); `verify` retries once and uses `alt_urls`; line **ids** (`line_ids.py`, `L('id')`) and `Ws` with a check that lists every word it could not find; `variety_lint --expect N` never says OK on a wrong shot count; kit quirks and rules in `references/style-common.md`; `issue close`; known-issues merged with the owner's copy.
- Style sheets of all four styles rendered in headless Chrome; fixed two engine bugs this showed (hard-coded caption/sheet font, hard-coded paper colours).

## 0.3.0 — 2026-12-13
- **Styles are now selectable.** New shared `engine/` + per-style `styles/<id>/` (`style.json`, `theme.js`, `STYLE.md`, preview). `wide.mjs styles` lists them (`--json`, `--check`), `new <name> --style <id>` is required when several are installed, `preview <id>` renders a style sheet. SKILL.md stage 0 makes Claude ask the person.
- **Three new styles:** `midnight-mint`, `graphite-sky`, `plum-lavender` (contrast-checked, style sheets rendered in headless Chrome; no full video yet, see known-issues 69).
- **Brand is configurable.** No hard-coded channel name; `channel/channel.json` (filled in on the first run) supplies the on-screen name and the call to action; the logo kind comes from the style. The author's own pack moved to `examples/toolemi-channel/`.
- **Engine reads a theme** (`src/theme.js`): palette, tints, fonts, backgrounds, caption colours, thumbnail colours. Default style verified identical to the previous engine (262,153 recorded canvas calls, 0 differences).
- **Fix (known-issues 33):** `sources.py check` now says when verify results are missing (e.g. `sources.json` replaced).
- Home folder is `~/.wide-explainer` (an existing `~/.toolemi` or `WIDE_EXPLAINER_HOME` / `TOOLEMI_HOME` is still honoured).
- Cleanup: removed project data, one-off update scripts and backups; added README, LICENSE, `.gitignore`.

## 0.2.0
Earlier internal versions (see `references/known-issues.md` for the dated fixes).
