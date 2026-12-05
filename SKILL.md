---
name: wide-explainer-fa
description: Make narrated, voice-only Persian explainer videos for YouTube (16:9, 1920×1080, 5-15 minutes) fully in code, free, with chapters, key-phrase captions, source lower-thirds, a separate SRT/VTT, a thumbnail and the delivery package. Use for any wide / landscape / long YouTube video from Toolemi (تولمی) or a similar channel: "ویدیوی یوتیوب", "ویدیوی عریض", "ویدیوی ۱۰ دقیقه‌ای", چپتر، تامنیل، زیرنویس. NOT for vertical short videos.
---

# wide-explainer-fa — long Persian YouTube videos (16:9)

One style ships with the skill: **Toolemi Wide** (`styles/toolemi-wide/`, read `STYLE.md` first; `style-sheet.png` shows it). The channel's own rules live in `channel/` (read `channel/rules/script-rules.md` before writing a single line). Everything is inside this folder: nothing to download except the Persian timing model at setup.

## Before you start (once)
`node scripts/wide.mjs setup` (Node 22+, ffmpeg, Chrome/Edge, Python 3.10+; downloads the multilingual Whisper model from GitHub) then `node scripts/wide.mjs selftest` → "SELFTEST PASSED". Read `references/persian.md` (rules for Persian), `references/youtube.md` (structure, chapters, delivery) and `references/render-free.md` (rendering on a weak computer for free).

## The workflow (walk the person through it step by step, one stage at a time)
1. **Topic + sources.** Agree the question the video answers. Gather sources from original/official pages, **open and read each one**, copy the exact quote that contains the figure into `sources.json` (`node scripts/wide.mjs py scripts/sources.py init <proj>`), run `sources.py verify <proj>` (opens each link and finds the quote). Show the person what you verified, what failed and what only a human can confirm (PDFs, paywalls: `manual` + `manual_note`).
2. **Structure.** Hook → map of steps → 2-5 chapters (each: claim → evidence → recap) → result → call to action. Decide chapter titles and tints.
3. **Script** in `script.json` (every line that states a figure: `"src": ["s1"]`; the narrator says the source's name in that line or the one before, and says what kind of source it is first; cards are drawn with `sourceCardOf(lt, t0, 's1')`) — then `sources.py check <proj>` must pass; (rules: `channel/rules/script-rules.md`, `references/persian.md`): `lines` with `text` (spoken) and `caps` (key phrases), `chapters`, `gap` after chapter-title lines. The person edits it; learn from their edits.
4. **Layout check without a voice:** `node scripts/wide.mjs new <name>` copies the example; `node scripts/wide.mjs py scripts/estimate.py <proj>` (estimated timing) → write `src/shots.js` (recipes in the example; one shot per beat, each element timed to the word that names it) → `node tools/capture.mjs check` → `sheet review/all.jpg 3 6` → look at the sheet and full frames (`frames`), fix, `node tools/variety_lint.mjs`.
5. **Recording** (the gate runs first and refuses on source problems): the person records their own voice (one file or per chapter). `node scripts/wide.mjs py scripts/words.py <proj> --audio rec.m4a` → read `data/spoken_diff.txt`, fix the script to what was said, rerun. Re-check the sheet (timings moved).
6. **Sound:** `node tools/capture.mjs cues` → `node scripts/wide.mjs py tools/mix.py <proj>`.
7. **Render:** draft first (`render_parts.mjs <proj> out.mp4 --draft --to 90`), then final in parts (`references/render-free.md`: own computer, or free GitHub Actions workflow in `.github/workflows/render.yml`). Check the result: duration, loudness, the first and last 10 s, one frame per chapter.
8. **Delivery (last):** `node tools/capture.mjs chapters`, `sources.py describe <proj>` (sources block for the description; run `verify` again if the check is older than 30 days), `node scripts/wide.mjs py scripts/srt.py <proj>` (fa.srt / fa.vtt), thumbnail (`capture.mjs thumb`), 3 titles, description with chapters + sources + hashtags, pinned comment. Details: `references/youtube.md`.

## Custom elements (always allowed, always in style)
When the topic needs a chart, shape, icon, diagram or any element the kit lacks, do not fake it with something that does not fit: **build it** as a function in `src/library/<name>.js` (rules and template: `styles/toolemi-wide/example/src/library/_template.js`: code only, the style's palette/fonts/glow, looks right in night and paper), show a preview frame, or **ask the person** for what you cannot make (an official logo, data, a photo they have the rights to). After the person approves it and it can serve other videos, save it: `node scripts/wide.mjs promote <project> <name> "<what it is for>"` (copies it into the style and lists it in `styles/toolemi-wide/LIBRARY.md`). Before building, check `LIBRARY.md` and the kit (`ic.*`, `art.*`, charts) so nothing is rebuilt.

## Working principles (so the person does not need extra chats)
- Quality first, then speed: never lower picture or script quality to finish faster; use drafts and cached parts for speed.
- A problem met while producing a video is fixed in the SKILL itself in the same step (code, rule or doc) and written to `references/known-issues.md` with its status; anything not fixed yet is logged there too, never skipped or left only in the chat.
- This skill must be usable from any new chat with no memory of past ones: everything needed (rules, style, channel pack, library, issues) lives in this folder.

## Rules that matter
- Canvas 1920×1080, content between y 110 and 850, nothing at the top right, caption zone y 925; the last seconds keep two end-screen tiles free.
- Persian: right-to-left, letterSpacing 0, ZWNJ intact, Shabnam/Lalezar/SG Kara/Vazirmatn only.
- Every number appears on screen when it is said; every source is named aloud and shown (sourceCard).
- No flashes/shake; amber is the only accent; brick red only for clues and rejection; ≤ 1 in 6 shots in the paper world.
- Never claim a render, a timing or a GitHub run worked without checking it; say what was and was not tested (`references/known-issues.md`).
- Keep the person's recorded voice local; cloud rendering needs no audio.

## Files
`scripts/` wide.mjs (setup/new/selftest/promote/py) · sources.py (verification gate) · estimate.py · words.py + fa_align.py + fa_text.py (timing) · srt.py · render_parts.mjs · ensure_chrome.mjs — `styles/toolemi-wide/` STYLE.md, style-sheet.png, example/ (engine `src/core/*`, `tools/capture.mjs` check|sheet|frames|video|thumb|chapters|cues|bench|eval, `tools/mix.py`, fonts) — `channel/` — `references/` — `.github/workflows/render.yml`.
