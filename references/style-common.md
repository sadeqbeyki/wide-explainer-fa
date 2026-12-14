# Common rules of every wide style (canvas, worlds, components, motion, captions, sound)

Every style uses the same engine, so these rules hold for all of them. Token names are **roles**, not colour names: `amber*` is the style's ONE accent colour (mint, sky blue, lavender… in other styles), `brick` is clue / thread / rejection, `aqua` and `rose` are small secondary washes, `night`/`navy`/`slate`/`mist`/`fog` are the dark world, `paper`/`cream`/`ink` the paper world. Hex values quoted below are those of the default style (Fog & Amber); other styles keep the role and change the colour (`styles/<id>/theme.js`).

## Canvas and safe zones (`core/lib.js → Z`)
- 1920×1080. Content lives at **y 110 – 850**, side margins 120. Right-to-left: the first item of a row, the title and the reading start are on the **right**.
- **Nothing important below y 850**: the key-phrase caption sits at y 925 and the player's controls cover the bottom ~110 px.
- **Top right is empty**: YouTube cards / the "i" button. The channel mark is top left (small, 70 % opacity) with the chapter marker under it («فصل ۲ از ۳ · شواهد»).
- The last N seconds (`script.endScreen`, default 20) keep two tiles free for YouTube end-screen elements (placed in Studio).

## Three worlds (choose per shot: `light`, `tint`)
| world | how | use | share |
|---|---|---|---|
| **night** | dark fog, drifting mist, the video's texture | default: explanation, evidence, numbers | ~60 % |
| **tint** | night with a dark chapter colour (`TINTS`: teal, plum, forest, indigo, rust) pouring in from the top left; the chapter card and its first shots | marks a chapter; a transition `block` wipes the colour in | ~25 % |
| **paper** | cream, navy ink, deep amber `#B9731B`, horizon line with clouds | a breath of light: a source on a page/phone, a definition, a recap. 1 in 6 shots at most; never two paper shots in a row without a reason | ~15 % |
Colours are mapped automatically in paper (`lc()`), so the same drawing code works in both.

## Components (`core/wide.js`, `core/variety.js`, `core/world.js`)
chapterCard · twoTone · steps (numbered nodes + brackets) · ringIcon (icon in a ring with halo) · frame('phone'|'tablet'|'paper') + pageLines · **sourceCard** (lower-third that appears when the narrator names a source) · endScreen · brandMark · horizon/cloud · 24 `ic.*` icons + 14 `art.*` figures · lineChart, donut, shareBar, network, timeline, ledger, orbit, venn, pyramid, flow, kinetic, roll · doodles/sticky · evidence `card`, `pin`, `thread`, `claim` (struck out), `stamp`.

## Motion
No flashes, no punches, no shake. Line-art draws itself; things appear **on the word that names them** (`Wd('word', line)`); a 4 % push-in per shot (the backdrop stays still); transitions: mist (signature), block (chapter colour), ink, paper, iris, grid, page, thread. Shots are 3-9 s; in a 10-minute video change the *kind* of picture at least every 3rd shot (the variety lint warns).

## Captions
On-screen: **key phrases** only (2-7 words, one amber word) at y 925; full subtitles are a separate `fa.srt`/`fa.vtt` for YouTube (`scripts/srt.py`). `"captions": "off"` removes the phrases.

## Sound (`tools/mix.py`)
Soft rounded effects (whoosh, pop, tock, thud, slide) under the voice and a quiet bed that ducks under it: nothing above ~5 kHz, no beeps. Chapter cards get `slide` + `thud`.

## Do / Don't
- Do introduce a source on screen (sourceCard) the moment it is named aloud, and put the number on screen the moment it is said.
- Do give each chapter its own tint; do end a chapter with a one-line recap shot.
- Don't use brick red for decoration. Don't put two paper shots in a row. Don't stack more than ~6 elements in a shot. Don't use photos of real people.
- End screen: `endScreen()` owns the centre column (brand y≈770, call-to-action y≈850) and the two tiles (y 256–684). Put any extra line («ادامه دارد…») below y=900 or above y=100, never between them.
