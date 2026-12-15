# Element library (shared by every style)
Elements made for one video that can serve others live in `engine/src/library/<name>.js` (every new video gets them, in any style, because `new` copies the engine). They draw only with the style's tokens, so they take on the look of the chosen style.
How an element gets here: during a video, when the topic needs a chart / shape / icon / diagram that the kit lacks, Claude **builds it with the style's tokens** (code only, `_template.js` rules), shows a preview frame, and — once the person approves — runs
`node scripts/wide.mjs promote <project> <name> "<what it is for>"`, which copies it into the engine library and adds a row below. Elements that depend on one video's content are not promoted.
| element | file | for | args | first used |
|---|---|---|---|---|
| barPair | src/library/barPair.js | two or three vertical bars counting up, one highlighted amber, to compare shares (e.g. 32% vs 14%) | cx, base, w, h, bars:[{v,label,sub,hot,faint}], p, {max, unit} | 2026-12-07 |
| driftGrid | src/library/driftGrid.js | schematic grid: where an object really was vs where the person put it the second and third time | cx, cy, w, h, lt, {study, t2, t3, dist} (times when each appears) | 2026-12-07 |
| versionCards | src/library/versionCards.js | a row of cards showing one phrase changing from version to version, with arrows | cx, cy, w, items:[{title,text,hot,t0}], lt, {h,size} | 2026-12-07 |

## Layout helper for many items
`layout('dots', n, {w, h, byColumn})` (in `variety.js`) gives the best square cell grid for ANY n (58, 120…) inside a w×h box; the result has `.cell`, `.cols`, `.rows`. Use it instead of `row`/`grid`, which are meant for a handful of items.
