# Graphite & Sky (id: graphite-sky) — گرافیت و آسمان · گرافیت خنثی و یک تأکید آبی روشن

Neutral graphite, a single sky-blue accent and a geometric type pairing (Vazirmatn for captions and numbers). Sober and newsroom-like: it suits news explainers, economy, finance and business.

**Best for:** news explainers, economy and finance, business, politics (neutral tone).

Canvas, safe zones, the three worlds (night / chapter tint / paper), components, motion, captions and sound are the same as in every wide style: read `references/style-common.md`. This style changes only what `theme.js` defines.

## Palette (`theme.js → T`)
night `#111317` · navy `#1A1D23` · slate `#30343D` · mist `#AEB4BF` · fog `#F2F4F7` · amber `#46BDFF` · amberD `#2E8FCC` · brick `#D2503F` · aqua `#5EE0B8` · rose `#FF8A70` · paper `#E8E9EB` · cream `#F3F4F6`
Chapter tints (`TINTS`, same names as every style): teal `#12404A` · plum `#3A2A4A` · forest `#1F3B2B` · indigo `#1B2A5E` · rust `#4A2B22`. Paper world: text `#1A1D23`, secondary `#59616E`, accent `#0D63A0` on `#F6F7F9` → `#E3E6EA`.
Rule: one accent colour (`amber`) per beat; `brick` only for clue / thread / rejection; `aqua` and `rose` only as small secondary washes.

## Type
SGKara, Shabnam, Vazirmatn (all SIL OFL, bundled). Roles: `cap` captions and labels · `body` · `num` big figures · `note` notes and figure labels · `lat` Latin names and sources. Letter-spacing 0, always.

## Logo mark
`bar` (top left, small, 70 % opacity, with the chapter marker under it).

## Status
Contrast of every text/background pair was computed (WCAG) and passes; the style was composed into a project and its drawing code was run, but **no rendered frame has been looked at yet** (`references/known-issues.md`, row 37). Run `node scripts/wide.mjs preview graphite-sky` on a computer with Chrome and look at `style-sheet.png` before the first real video.
