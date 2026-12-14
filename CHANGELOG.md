# Changelog

## 0.3.0 — 2026-12-13
- **Styles are now selectable.** New shared `engine/` + per-style `styles/<id>/` (`style.json`, `theme.js`, `STYLE.md`, preview). `wide.mjs styles` lists them (`--json`, `--check`), `new <name> --style <id>` is required when several are installed, `preview <id>` renders a style sheet. SKILL.md stage 0 makes Claude ask the person.
- **Three new styles:** `midnight-mint`, `graphite-sky`, `plum-lavender` (palettes contrast-checked; not yet rendered in a browser, see known-issues 37).
- **Brand is configurable.** No hard-coded channel name; `channel/channel.json` (filled in on the first run) supplies the on-screen name and the call to action; the logo kind comes from the style. The author's own pack moved to `examples/toolemi-channel/`.
- **Engine reads a theme** (`src/theme.js`): palette, tints, fonts, backgrounds, caption colours, thumbnail colours. Default style verified identical to the previous engine (262,153 recorded canvas calls, 0 differences).
- **Fix (known-issues 33):** `sources.py check` now says when verify results are missing (e.g. `sources.json` replaced).
- Home folder is `~/.wide-explainer` (an existing `~/.toolemi` or `WIDE_EXPLAINER_HOME` / `TOOLEMI_HOME` is still honoured).
- Cleanup: removed project data, one-off update scripts and backups; added README, LICENSE, `.gitignore`.

## 0.2.0
Earlier internal versions (see `references/known-issues.md` for the dated fixes).
