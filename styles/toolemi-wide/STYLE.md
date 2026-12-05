# Toolemi Wide — استایل تولمی عریض (YouTube, 16:9, 1920×1080, 24 fps)

**Idea:** the detective's notebook in the fog, on a widescreen. Thin glowing line-art on a dark fog; amber is the only accent; a clue is a red thread; a rejected claim is struck out in brick red. For 5-15 minute explainers it adds what a long video needs: chapters that change the colour of the world, a light "paper" breath now and then, and sources that are named on screen while they are named aloud.
It is the merge of the channel's own look (fog + amber line-art + evidence board) with three references: **soft colour washes and halos inside glowing outlines, lots of empty space, tiny labels** (dark neon explainer) · **a flat colour field per scene and numbered steps with brackets** (flat explainer with colour wipes) · **cream paper, navy ink, a horizon line with drifting clouds, a device frame, a two-tone title** (travel-app explainer). See `style-sheet.png` (drawn by this style's own code).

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

## Palette (`core/world.js → T`)
night `#0B1020` · navy `#141A33` · fog `#E8EEF0` · mist `#A9BCC6` · **amber `#F2B33D` (the accent)** · old amber `#C1884C` · brick `#B6402E` (**only** clue / thread / rejection) · aqua `#6FD3E0` and coral `#E8806B` (**only** as small secondary washes and in ring-icon clusters, never as a second accent on the same beat) · paper `#E9DFC8` · cream `#F1EADB`.
Rule: one accent colour per beat. Soft washes and halos (`halo`, `wash`) sit *behind or inside* an outline at ≤ 0.3 alpha; they never replace the line.

## Type (`FONT`)
Shabnam Bold (phrases, tags, labels) · Lalezar (chapter numbers, big figures) · SG Kara Light (notes, "شکل ۱ ·") · Vazirmatn (Latin names, sources). Letter-spacing 0, always. Two-tone titles: a light thin first line (mist) + a bold second line (fog/ink) + a short amber rule, anchored on the right.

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
