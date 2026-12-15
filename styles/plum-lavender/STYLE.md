# Plum & Lavender (id: plum-lavender) — آلویی و اسطوخودوس · شبِ آلویی و یک تأکید اسطوخودوسی

Deep plum night, one lavender accent and the friendly Shabnam/Lalezar pairing. Warm and reflective: it suits psychology, philosophy, history and culture.

**Best for:** psychology, philosophy, history, culture and books.

Canvas, safe zones, the three worlds (night / chapter tint / paper), components, motion, captions and sound are the same as in every wide style: read `references/style-common.md`. This style changes only what `theme.js` defines.

## Palette (`theme.js → T`)
night `#120C1E` · navy `#1C1430` · slate `#37294F` · mist `#BDB1D6` · fog `#F2EEF9` · amber `#B79CFF` · amberD `#8F73E0` · brick `#D2503F` · aqua `#6FD3E0` · rose `#F29AB8` · paper `#EBE5F2` · cream `#F5F1FA`
Chapter tints (`TINTS`, same names as every style): teal `#173F4A` · plum `#3D2150` · forest `#243D2C` · indigo `#25286A` · rust `#4A2A32`. Paper world: text `#1C1430`, secondary `#5E5370`, accent `#5E3FB8` on `#F7F3FB` → `#E6DFF0`.
Rule: one accent colour (`amber`) per beat; `brick` only for clue / thread / rejection; `aqua` and `rose` only as small secondary washes.

## Type
Lalezar, SGKara, Shabnam, Vazirmatn (all SIL OFL, bundled). Roles: `cap` captions and labels · `body` · `num` big figures · `note` notes and figure labels · `lat` Latin names and sources. Letter-spacing 0, always.

## Logo mark
`dot` (top left, small, 70 % opacity, with the chapter marker under it).

## Status
Contrast of every text/background pair passes (WCAG, `node scripts/wide.mjs styles --check`). The style sheet (`style-sheet.png`) was rendered in headless Chrome and looked at; this found and fixed two engine bugs (fonts and a paper colour that were hard-coded). **Not yet done: a full video in this style with a real voice.** Report anything odd with the issue log (`node scripts/wide.mjs issue`).
