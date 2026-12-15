# Midnight Mint (id: midnight-mint) — نعنای نیمه‌شب · شبِ آبی‌سبز و یک تأکید نعنایی

Deep teal-black night, a single mint accent and cool colour washes. Clean and clinical rather than moody: it suits science, technology, health and data explainers.

**Best for:** science, technology, health, data stories.

Canvas, safe zones, the three worlds (night / chapter tint / paper), components, motion, captions and sound are the same as in every wide style: read `references/style-common.md`. This style changes only what `theme.js` defines.

## Palette (`theme.js → T`)
night `#06141A` · navy `#0C222B` · slate `#1F3A44` · mist `#9DBDB7` · fog `#E7F4F1` · amber `#3FE0B0` · amberD `#2BA583` · brick `#D2503F` · aqua `#6CB8F0` · rose `#F08A74` · paper `#E3EBE6` · cream `#EEF4F0`
Chapter tints (`TINTS`, same names as every style): teal `#0F4552` · plum `#2E2A5A` · forest `#1B4034` · indigo `#1C2F63` · rust `#4A2C22`. Paper world: text `#0C222B`, secondary `#4D6B66`, accent `#0A7154` on `#F1F6F3` → `#DCE7E1`.
Rule: one accent colour (`amber`) per beat; `brick` only for clue / thread / rejection; `aqua` and `rose` only as small secondary washes.

## Type
SGKara, Shabnam, Vazirmatn (all SIL OFL, bundled). Roles: `cap` captions and labels · `body` · `num` big figures · `note` notes and figure labels · `lat` Latin names and sources. Letter-spacing 0, always.

## Logo mark
`dot` (top left, small, 70 % opacity, with the chapter marker under it).

## Status
Contrast of every text/background pair passes (WCAG, `node scripts/wide.mjs styles --check`). The style sheet (`style-sheet.png`) was rendered in headless Chrome and looked at; this found and fixed two engine bugs (fonts and a paper colour that were hard-coded). **Not yet done: a full video in this style with a real voice.** Report anything odd with the issue log (`node scripts/wide.mjs issue`).
