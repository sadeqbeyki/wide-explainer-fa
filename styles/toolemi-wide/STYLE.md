# Fog & Amber (id: toolemi-wide) — مه و کهربا · YouTube, 16:9, 1920×1080, 24 fps

**Idea:** the detective's notebook in the fog, on a widescreen. Thin glowing line-art on a dark fog; amber is the only accent; a clue is a red thread; a rejected claim is struck out in brick red. For 5-15 minute explainers it adds what a long video needs: chapters that change the colour of the world, a light "paper" breath now and then, and sources that are named on screen while they are named aloud.
It is the merge of the channel's own look (fog + amber line-art + evidence board) with three references: **soft colour washes and halos inside glowing outlines, lots of empty space, tiny labels** (dark neon explainer) · **a flat colour field per scene and numbered steps with brackets** (flat explainer with colour wipes) · **cream paper, navy ink, a horizon line with drifting clouds, a device frame, a two-tone title** (travel-app explainer). See `style-sheet.png` (drawn by this style's own code).


> Canvas, safe zones, the three worlds, components, motion, captions, sound and the do/don't list are common to all styles: read `references/style-common.md` too. The tokens of this style are in `theme.js`.

## Palette (`core/world.js → T`)
night `#0B1020` · navy `#141A33` · fog `#E8EEF0` · mist `#A9BCC6` · **amber `#F2B33D` (the accent)** · old amber `#C1884C` · brick `#B6402E` (**only** clue / thread / rejection) · aqua `#6FD3E0` and coral `#E8806B` (**only** as small secondary washes and in ring-icon clusters, never as a second accent on the same beat) · paper `#E9DFC8` · cream `#F1EADB`.
Rule: one accent colour per beat. Soft washes and halos (`halo`, `wash`) sit *behind or inside* an outline at ≤ 0.3 alpha; they never replace the line.

## Type (`FONT`)
Shabnam Bold (phrases, tags, labels) · Lalezar (chapter numbers, big figures) · SG Kara Light (notes, "شکل ۱ ·") · Vazirmatn (Latin names, sources). Letter-spacing 0, always. Two-tone titles: a light thin first line (mist) + a bold second line (fog/ink) + a short amber rule, anchored on the right.

