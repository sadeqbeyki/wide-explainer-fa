// pack.js - draws the owner's icon pack (pack-data.js, made by scripts/import_icons.py) with the ink brush, in the active style.
//   icon(name, x, y, s, p = 1, t = 0, o = {})   origin = centre; at s = 1 the icon box is 256 units, its ground line 80 below the centre
//   COLOUR RULE (agreed with the owner): one colour per icon. A thing with a colour of its own keeps it, in the style's tone
//   (NATURAL: leaf green, water blue, flame ochre, heart rose); everything else is the accent when it is the subject, a quiet
//   grey when it only supports (focus: false). The pack's own mixed colours are never shown.
//   o: { tone: token name (the colour this moment calls for), focus: false, wash: false, ground: false, dot: false, col: line token, float: true }
// Names, groups and Persian labels: references/pack.md. Colours come from the style's tokens.
import { ctx, clamp } from './lib.js';
import { T, lc } from './world.js';
import { brush, PAGE } from './ink.js';
import { PACK } from './pack-data.js';

export const ICONS = Object.keys(PACK);
export const PACK_GROUPS = ICONS.reduce((g, k) => { (g[PACK[k].g] ||= []).push(k); return g; }, {});
export const labelOf = (name) => PACK[name]?.fa || '';
export const NATURAL = Object.fromEntries(Object.entries({
  ok: 'leaf helix-leaf seed root ecosystem resilience memory-tree bacteria',
  aqua: 'fish ship-thought cell cell-division culture-globe sleep',
  gold: 'bulb torch book-candle star bell motivation',
  rose: 'heart heart-balance brain head-mind flower empathy butterfly mushroom protein',
}).flatMap(([tk, names]) => names.split(' ').map((n) => [n, tk])));
/** the one colour an icon is shown in */
export const toneOf = (name, o = {}) => o.tone || NATURAL[name] || (o.focus === false ? 'mist' : 'amber');
const colour = (tk) => (tk === 'page' ? PAGE() : lc(T[tk] || T.amber));   // a style without «gold» shows its accent
const pairs = (f) => { const out = []; for (let i = 0; i < f.length; i += 2) out.push([f[i], f[i + 1]]); return out; };
const trace = (q) => { ctx.beginPath(); q.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); };

export function icon(name, x, y, s = 1, p = 1, t = 0, o = {}) {
  const d = PACK[name];
  if (!d) { console.warn(`PACK: no icon called «${name}»`); return; }
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y + (o.float ? Math.sin(t * 1.5 + name.length) * 5 * s : 0)); ctx.scale(2 * s, 2 * s); ctx.translate(-64, -64);
  const a0 = ctx.globalAlpha ?? 1, fade = clamp((p - 0.35) / 0.5), one = toneOf(name, o);
  if (o.wash !== false && fade > 0) for (const [tk, a, f] of d.wash) { ctx.globalAlpha = a0 * fade * a * 1.25; ctx.fillStyle = colour(one); trace(pairs(f)); ctx.fill(); }
  ctx.globalAlpha = a0;
  const n = d.parts.length;
  d.parts.forEach(([col, w, closed, fill, f], i) => {
    const t0 = (i / Math.max(1, n)) * 0.45, q = clamp((p - t0) / 0.55), pts = pairs(f);
    if (fill && fade > 0) { ctx.globalAlpha = a0 * fade; ctx.fillStyle = colour(fill); trace(pts); ctx.fill(); ctx.globalAlpha = a0; }
    if (col) brush(pts, w * 1.25, q, { col: colour(col === 'fog' && o.col ? o.col : col), sharp: true, closed: !!closed, taper: closed ? 0 : 0.25 });
  });
  if (o.ground !== false) d.ground.forEach((f) => brush(pairs(f), 1.05, clamp((p - 0.5) * 2), { sharp: true, a: 0.75 }));
  if (o.dot !== false && fade > 0) for (const [, cx, cy, r] of d.dots) { ctx.fillStyle = colour(one); ctx.beginPath(); ctx.arc(cx, cy, r * fade, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
