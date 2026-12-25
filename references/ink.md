# The ink kit (style paper-ink)
`core/ink.js`: brush lines that draw themselves, faceless line people, and objects for philosophy, psychology, sociology and politics. Colours follow the style tokens.
See it: `node scripts/wide.mjs cast paper-ink --out <dir>`.

```js
import { ink, person, people, ground, brush } from './core/ink.js';
ground(820, p);                                                   // the hand-drawn floor
person(600, 820, 1.35, p, { pose: 'walk', coat: 'amber', t });    // origin = feet, ~200 tall at s = 1
ink.door(1100, 820, 1.8, p, t, { open: 1 });                      // objects: origin = middle of the base
ink.sun(1600, 230, 0.8, p, t);                                    // sun, moon, birds, enso: origin = centre
```
## People
`pose`: stand walk sit think point raise read speak push bow hug arms-open · `hair`: short long bun bald hat scarf curly · `hold`: book umbrella bag flag lantern newspaper phone balloon · `coat`: amber aqua ok rose fog mist paper none · `silhouette: true` (tiny, far away) · `flip`, `t`, `ph`.
`people(x, y, s, p, t, [{ dx, ...options }])` draws a group.

## Objects
- **nature:** `sun` `moon` `mountain` `hill` `pine` `tree` `bareTree` `grass` `birds` `bird` `water` `path` `lamp` `bench` `house`
- **philosophy:** `cave` `scales` `labyrinth` `mirror` `ladder` `hourglass` `signpost` `boulder` `statue` `door` `enso`
- **psychology:** `head` `brain` `iceberg` `mask` `knot` `roots` `cage` `shadow` `couch` `tether` `boat`
- **sociology:** `crowd` `network` `city` `factory` `school` `phone` `pyramid` `wall` `bridge`
- **politics:** `podium` `ballotBox` `parliament` `seats` `throne` `crown` `puppet` `pawn` `king` `megaphone` `newspaper` `barbedWire` `protest`

Options: `head {inside: spiral|tree|sun|door|birds|knot}` · `knot {untie: 0..1}` · `door {open: 0..1}` · `cage {open, bird: false}` · `signpost {labels: ['راست','چپ']}` · `scales {tilt}` · `seats {share: 0..1}` (a share shown this way is a figure: it needs a source) · `crowd {n, one}` · `pyramid {levels}` · `wall {broken: true}` · `tree {leaves: 'amber'|'ok'|false}` · `mask {dark, sad}` · `pawn/king {dark}` · `barbedWire {bird: true}`.

## More icons
125 small subject icons (philosophy, psychology, sociology, politics, biology, video) are in the pack: `references/pack.md`. `ink.*` objects are for large scene pieces, `icon()` for symbols.

## Choosing
Draw the idea, not the word: freedom = `cage {open}` · confusion to clarity = `knot {untie}` · the unconscious = `iceberg` · manipulation = `puppet` · class = `pyramid` · polarisation = `wall` then `bridge` · choice = `signpost` · repetition without end = `boulder` on `hill` · shadow self = `shadow` · being held back = `tether`.
