// A library element of the wide engine (any style). Copy this file to <name>.js, rename the function, draw ONLY with the style's own tools.
// Kit quirks and rules learned in production: references/style-common.md (last section). Read them before drawing.
// Rules: pure function of time (p = 0..1 progress, or lt = local time); coordinates in 1920x1080 space; colours from T (one accent per beat);
// line-art through glow(); soft colour only through halo()/wash() at <= 0.3 alpha; text through text()/tag() (Shabnam/Lalezar/SG Kara/Vazirmatn);
// must also look right in the paper world (light): colours go through the style's functions, never raw hex for ink; no photos of real people.
// Place it inside the element's own box: (x, y) = centre, s = scale (1 = about 300 px wide), p = draw progress 0..1.
import { ctx, TAU, clamp, eo } from '../core/lib.js';
import { T, glow, halo, text } from '../core/world.js';

export function exampleElement(x, y, s = 1, p = 1, o = {}) {
  halo(x, y, 220 * s, o.col || T.amber, 0.14 * p);
  glow(() => { ctx.beginPath(); ctx.arc(x, y, 90 * s, 0, TAU * eo(clamp(p))); }, o.col || T.amber, 4, 1, 800);
  if (o.label) text(o.label, x, y + 150 * s, 38 * s, { f: 'cap', col: T.fog, sc: clamp(p * 2) });
}
export const meta = { name: 'exampleElement', purpose: 'a ring that draws itself with a label (template, delete)', args: 'x, y, s, p, { col, label }' };
