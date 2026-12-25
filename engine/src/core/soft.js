// soft.js - shared painting for the cast / icons2 / props kits: opaque soft fills mixed from the style's tokens + the kit's glowing outline.
// A "tint" is a token name with a strength, e.g. 'amber:.35' = 35 % of the accent over the world's base colour (night, or cream on paper).
import { ctx, clamp } from './lib.js';
import { T, glow, lc, isLight, hexRGB } from './world.js';
import { THEME } from '../theme.js';

export const toRGB = (h) => hexRGB(h).split(',').map(Number);
/** blend two '#rrggbb' colours: k = 0 gives a, k = 1 gives b */
export const mix = (a, b, k) => { const A = toRGB(a), B = toRGB(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** '#rrggbb' for a tint spec ('mist:.3'); a '#rrggbb' or rgba() string is returned as it is */
export const tint = (spec) => {
  if (spec[0] === '#' || spec.startsWith('rgb')) return spec;
  const [n, k = '1'] = spec.split(':'), light = isLight();
  return mix(light ? (THEME.ink ? THEME.light.night : T.cream) : T.night, lc(T[n] || T.mist), clamp(+k * (light ? 0.75 : 1)));
};
export const path = (fn) => () => { ctx.beginPath(); fn(); };
/** fill a path (fades in after the outline has started to draw); keeps the caller's globalAlpha */
export function fillP(pathFn, spec, p = 1) {
  const a = clamp((p - 0.35) / 0.5); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; pathFn(); ctx.fillStyle = tint(spec); ctx.fill(); ctx.restore();
}
/** outline only, the kit's three-stroke glow; unlike glow() alone it respects the caller's globalAlpha */
export const line = (pathFn, col, w = 3.4, p = 1, L = 500, a = 1) => glow(pathFn, col, w, p, L, a * ctx.globalAlpha);
/** fill + outline of one shape */
export function part(pathFn, spec, col = T.fog, w = 3.4, p = 1, L = 500, a = 1) { fillP(pathFn, spec, p); line(pathFn, col, w, p, L, a); }
export const tr = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
