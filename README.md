# wide-explainer-fa

A Claude skill that produces **narrated Persian explainer videos for YouTube** (16:9, 1920×1080, 5–15 min) entirely in code and for free: chapters, key-phrase captions, on-screen source cards, a separate SRT/VTT, a thumbnail and the delivery package (titles, description, pinned comment).

You record your own voice; the skill writes and checks the script against verified sources, times everything to the spoken words, renders the video and prepares the upload.

> خلاصه به فارسی: این اسکیل ویدیوهای توضیحی فارسی (عریض، ۵ تا ۱۵ دقیقه) برای یوتیوب می‌سازد؛ با منبع‌های راستی‌آزمایی‌شده، زیرنویس، چپتر و تامنیل. صدا را خودتان ضبط می‌کنید. **برای هر ویدیو یک استایل انتخاب می‌کنید** و نام و تنظیمات کانال خودتان را یک بار وارد می‌کنید.

## Requirements
Node 22+, ffmpeg, Chrome or Edge, Python 3.10+. The multilingual Whisper timing model is downloaded once at setup.

## Quick start
```bash
node scripts/wide.mjs doctor     # what is installed, and how to install what is missing
node scripts/wide.mjs setup      # one time
node scripts/wide.mjs selftest   # must print: SELFTEST PASSED
node scripts/wide.mjs styles     # the installed styles, with previews
```
Then ask Claude for a video. It asks for your channel details the first time, lets you choose a style, and follows the 8-stage workflow in `SKILL.md`.

## Thumbnail, tests, new chat
```bash
node scripts/wide.mjs thumb-prompt <project>   # prompt for the picture (no text in it)
node scripts/wide.mjs thumbnail <project>      # title and logo added in the style's fonts
node scripts/wide.mjs py import_docx <draft.docx> <project>   # a Word draft into script.json
node scripts/wide.mjs test                     # the skill's own tests (--dev adds golden + browser tests)
node scripts/wide.mjs handoff <project>        # HANDOFF.md to continue in a new chat
```

## Styles
| id | look | suits |
|---|---|---|
| `toolemi-wide` | Fog & Amber: night fog, amber accent, detective-notebook line-art | investigations, evidence-based explainers |
| `midnight-mint` | deep teal-black, mint accent | science, tech, health, data |
| `graphite-sky` | neutral graphite, sky-blue accent, geometric type | news, economy, business |
| `plum-lavender` | plum night, lavender accent | psychology, philosophy, history, culture |
| `paper-ink` | hand-drawn ink on warm paper, one brick-red accent, lots of space | philosophy, psychology, sociology, politics |

All styles share one engine, so every scene recipe, caption rule and library element works in each of them. The three newer styles have rendered style sheets and passed contrast checks, but no full video with a real voice yet (`references/known-issues.md`, row 69).

**Make or add a style:** copy a folder in `styles/`, change `theme.js` (palette, chapter tints, fonts from the bundled ones, backgrounds, logo kind) and `style.json`, then run `node scripts/wide.mjs styles --check` (validates tokens and WCAG contrast).

## What is inside
| Folder | Purpose |
|---|---|
| `scripts/` | setup/styles/new/preview/selftest/promote, source verification gate, word budget, timing, SRT, part rendering |
| `engine/` | the shared engine and tools (also a small demo project) |
| `styles/<id>/` | one folder per style: `style.json`, `STYLE.md`, `theme.js`, preview |
| `channel/` | your channel pack: brand, call to action, script rules (filled in on the first run) |
| `examples/toolemi-channel/` | a finished example of a channel pack |
| `references/` | Persian rules, YouTube structure, free rendering, word-budget flex, shared style rules, element library, known issues |
| `.github/workflows/` | optional free cloud rendering (video only; your voice stays on your computer) |

## Known limits
See `references/known-issues.md`: every problem met in production is logged there with its status (fixed / worked around / open), including what was and was not tested.

## License
See `LICENSE` for the code and docs. Fonts (Shabnam, Lalezar, SG Kara, Vazirmatn) are under the SIL Open Font License 1.1; see `engine/fonts/`.
