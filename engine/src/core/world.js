// world.js - the visual language of the active style (the default style is "the detective's notebook in the fog", widescreen).
// Three worlds per chapter: night (fog, default) · tint (night with a chapter colour field) · paper (cream, navy ink: a breath of light).
// Thin glowing line-art with soft colour washes inside, amber as the accent, brick red only for clues / thread / rejection.
// Everything is a pure function of time (shots call these with their local time).
import { ctx, W, H, Z, clamp, lerp, seg, eo, eio, eob, TAU, rr, isRTL } from './lib.js';
import { THEME } from '../theme.js';   // the style's tokens: palette, chapter tints, fonts, backgrounds (see styles/<id>/theme.js)

export const T = THEME.T;
export const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
// colour roles as 'r,g,b' for rgba(): every translucent overlay is built from the theme, never from a literal
export const RGB = { fog: hexRGB(THEME.T.fog), mist: hexRGB(THEME.T.mist), ink: hexRGB(THEME.light.fog), amber: hexRGB(THEME.T.amber), paper: hexRGB(THEME.T.paper), brick: hexRGB(THEME.T.brick), glass: THEME.bg.glassRGB, mistSoft: THEME.bg.mistSoftRGB };
// chapter tints (dark colour fields for the `tint` world)
export const TINTS = THEME.TINTS;
export const FONT = THEME.FONT;
export const font = (k, s) => FONT[k].replace('{s}', s);
export const pop = (lt, t0, d = 0.3) => (lt < t0 ? 0 : eob(seg(lt, t0, t0 + d)));
export const fade = (lt, t0, d = 0.3) => eo(seg(lt, t0, t0 + d));

// ───────────── light mode: the paper world swaps colours so the same drawing code works on cream ─────────────
let LIGHT = false;
export const setLight = (b) => { LIGHT = !!b; };
export const isLight = () => LIGHT;
const LMAP = Object.fromEntries(Object.entries(THEME.light).map(([k, v]) => [T[k], v]));   // dark-world colour -> its paper-world colour
export const lc = (c) => (LIGHT && LMAP[c]) || c;

let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } return globalThis.__makeCanvas(w, h); };

// ───────────── backgrounds (cached; only the drifting mist is drawn per frame) ─────────────
const CACHE = {};
function base(light, tint) {
  const key = (light ? 'L' : 'N') + (tint || ''); if (CACHE[key]) return CACHE[key];
  const c = mk(W, H), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, W * 0.25, H);
  if (light) { gr.addColorStop(0, THEME.bg.lightTop); gr.addColorStop(1, THEME.bg.lightBottom); }
  else if (tint) { gr.addColorStop(0, tint); gr.addColorStop(0.55, T.night); gr.addColorStop(1, THEME.bg.deep); }
  else { gr.addColorStop(0, THEME.bg.nightTop); gr.addColorStop(0.6, T.night); gr.addColorStop(1, THEME.bg.deep); }
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const lp = g.createRadialGradient(W * 0.82, H * 0.1, 0, W * 0.82, H * 0.1, W * 0.7); lp.addColorStop(0, `rgba(${THEME.bg.glow},${THEME.bg.glowA[light ? 1 : 0]})`); lp.addColorStop(1, `rgba(${THEME.bg.glow},0)`); g.fillStyle = lp; g.fillRect(0, 0, W, H);
  seed = 11; for (let i = 0; i < 26000; i++) { g.fillStyle = light ? (THEME.ink ? `rgba(255,255,255,${rnd() * 0.035})` : `rgba(60,40,20,${rnd() * 0.05})`) : THEME.ink ? `rgba(${THEME.bg.grain},${rnd() * 0.07})` : `rgba(255,255,255,${rnd() * 0.035})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  if (THEME.ink && !light) { g.lineWidth = 1; for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * H, a = rnd() * 6.28, l = 6 + rnd() * 16; g.strokeStyle = `rgba(${THEME.bg.grain},${0.03 + rnd() * 0.06})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }   // paper fibres
  return (CACHE[key] = c);
}
function blob(light, w = 900, h = 500, alpha = 1) {
  const k = `b${light}_${w}_${h}_${alpha}`; if (CACHE[k]) return CACHE[k];
  const c = mk(w, h), g = c.getContext('2d'); const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  rg.addColorStop(0, light ? 'rgba(120,110,90,.18)' : `rgba(${RGB.mistSoft},.20)`); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = alpha; g.fillStyle = rg; g.save(); g.translate(w / 2, h / 2); g.scale(1, 0.55); g.translate(-w / 2, -h / 2); g.fillRect(0, 0, w, h); g.restore(); return (CACHE[k] = c);
}
/** the static part of a world's background (gradient, light pool, grain): one cached image */
export const bgBase = (light, tint) => base(light, tint);
/** the drifting mist (4 soft blobs, pre-scaled so no resampling happens per frame) */
export function mistLayer(t, light = false) {
  if (THEME.ink) return;   // clean paper: no drifting fog
  const b = blob(light, 1100, 600, 0.9);
  for (let i = 0; i < 4; i++) { const x = (W + 900 - ((i * 613 + t * (11 + 4 * i)) % (W + 1300))) - 700, y = 80 + i * 250 + Math.sin(t * 0.25 + i * 2) * 40; ctx.drawImage(b, x, y); }
}
/** the world's backdrop. light = paper world; tint = a TINTS colour for the tint world */
export function bg(t, light = false, tint = null) { ctx.drawImage(base(light, tint), 0, 0); mistLayer(t, light); }
/** mist that clears at the start of a shot (drifts from right to left, the reading direction of Persian) */
export function mistWipe(lt, light = false, d = 0.7) {
  if (lt >= d) return; const k = 1 - eio(lt / d); ctx.save(); ctx.globalAlpha = 0.85 * k; if (!THEME.ink) { ctx.drawImage(blob(light, 1900, 760), -300 - lt * 260, 80); ctx.drawImage(blob(light, 1800, 800), -100 - lt * 340, 380); } ctx.fillStyle = THEME.ink ? (light ? THEME.bg.wipeNight : THEME.bg.wipe) : light ? '#E7DFCD' : '#0B1020'; ctx.globalAlpha = (THEME.ink ? 1 : 0.55) * k; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/** a flat outlined cloud / mist puff (the paper world's drifting decoration). */
export function cloud(x, y, s = 1, a = 1, fillCol = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineJoin = 'round';
  const p = () => { ctx.beginPath(); ctx.moveTo(-70, 20); ctx.arc(-50, 0, 24, Math.PI * 0.9, Math.PI * 1.55); ctx.arc(-8, -12, 34, Math.PI * 1.15, Math.PI * 1.9); ctx.arc(40, 2, 26, Math.PI * 1.45, Math.PI * 0.3); ctx.lineTo(-62, 26); ctx.closePath(); };
  p(); ctx.fillStyle = fillCol || (LIGHT ? 'rgba(255,255,255,.7)' : `rgba(${RGB.mist},.10)`); ctx.fill(); ctx.strokeStyle = LIGHT ? `rgba(${RGB.ink},.55)` : `rgba(${RGB.fog},.4)`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
/** a thin ground line across the scene with clouds drifting above it (ref: explainer "horizon") */
export function horizon(y, t, o = {}) {
  ctx.save(); ctx.strokeStyle = LIGHT ? `rgba(${RGB.ink},.75)` : `rgba(${RGB.fog},.35)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.restore();
  const n = o.n ?? 5; for (let i = 0; i < n; i++) { const sp = 10 + (i % 3) * 5, x = W + 150 - ((i * 487 + t * sp) % (W + 400)), yy = y - 90 - (i % 3) * 60 - ((i * 53) % 40); cloud(x, yy, 0.8 + (i % 3) * 0.25, 0.9); }
}

// ───────────── soft colour: halos and washes (the glow-fill look) ─────────────
/** a soft light halo behind a figure */
export function halo(x, y, r, c = T.amber, a = 0.28) { if (THEME.ink) return blot(x, y, r * 0.55, c, a * 0.55); const g = ctx.createRadialGradient(x, y, 0, x, y, r); const rgb = hexRGB(c === T.aqua || c === T.rose || c === T.amber ? c : T.amber); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
/** a watercolour blot: a few irregular translucent layers (the halo of the ink styles). Deterministic. */
export function blot(x, y, r, c = T.amber, a = 0.14, seedN = 1) {
  if (a <= 0 || r <= 0) return; ctx.save(); ctx.fillStyle = lc(c); const a0 = ctx.globalAlpha;
  for (let k = 0; k < 3; k++) { ctx.globalAlpha = a0 * a * (0.5 - k * 0.08); ctx.beginPath(); for (let i = 0; i <= 48; i++) { const q = (i % 48) / 48 * TAU, rr_ = r * (1 - k * 0.17) * (1 + 0.08 * Math.sin(q * 3 + seedN + k * 2) + 0.035 * Math.sin(q * 5 + seedN * 3 + k)); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * rr_ + k * r * 0.04, y + Math.sin(q) * rr_ * 0.92); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
/** fill a closed path softly with a two-colour wash (clipped to the path), e.g. wash(() => rr..., T.aqua, T.amber, x, y, w, h) */
export function wash(path, c1 = T.aqua, c2 = T.amber, x = 0, y = 0, w = 200, h = 200, a = 0.30) {
  ctx.save(); path(); ctx.clip(); const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, w + 80, h + 80); ctx.restore();
}
// ───────────── glowing line-art ─────────────
/** stroke `path()` three times (wide faint, medium, thin bright) = a glow without shadowBlur (fast). p = draw-on progress 0..1, L = rough path length */
export function glow(path, col = T.amber, w = 5, p = 1, L = 1400, a = 1) {
  if (p <= 0) return; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = lc(col);
  if (p < 1) { ctx.setLineDash([L, L * 2]); ctx.lineDashOffset = L * (1 - eio(p)); }
  for (const [lw, al] of THEME.ink ? [[w * 0.85, 0.94]] : [[w * 6, 0.06], [w * 3, 0.14], [w, 1]]) { /* ink styles: one plain line, no glow */ ctx.globalAlpha = al * a; ctx.lineWidth = lw; path(); ctx.stroke(); }
  ctx.restore();
}
const tr = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
const dark = (a = 0.55) => (ctx.fillStyle = `rgba(${RGB.glass},${a})`);   // translucent fill so thin lines stay readable over mist

export const art = {
  head(x, y, s, p = 1, col = T.fog) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(120, 470); ctx.bezierCurveTo(110, 380, 90, 330, 90, 270); ctx.bezierCurveTo(60, 200, 80, 100, 170, 60); ctx.bezierCurveTo(260, 20, 360, 60, 380, 150); ctx.bezierCurveTo(385, 190, 392, 215, 402, 240); ctx.lineTo(425, 285); ctx.lineTo(400, 295); ctx.bezierCurveTo(398, 320, 396, 335, 388, 350); ctx.bezierCurveTo(396, 370, 380, 390, 360, 395); ctx.bezierCurveTo(330, 430, 300, 440, 285, 470); }, col, 3.2, p, 1500); }); },
  spiral(x, y, r, p = 1, col = T.amber) { glow(() => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * 6 * Math.PI, rr_ = r * (0.1 + 0.9 * t); i ? ctx.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_) : ctx.moveTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } }, col, 3.4, p, 1200); },
  person(x, y, s, p = 1, o = {}) { tr(x, y, s, () => { const c = o.col || T.fog; glow(() => { ctx.beginPath(); ctx.arc(0, -52, 40, 0, TAU); }, c, 4, p, 260); glow(() => { ctx.beginPath(); ctx.moveTo(-58, 80); ctx.quadraticCurveTo(-58, -6, 0, -6); ctx.quadraticCurveTo(58, -6, 58, 80); }, c, 4, p, 360);
    if (o.hat) glow(() => { ctx.beginPath(); ctx.ellipse(0, -86, 62, 12, 0, 0, TAU); ctx.moveTo(-34, -88); ctx.lineTo(-34, -126); ctx.quadraticCurveTo(0, -140, 34, -126); ctx.lineTo(34, -88); }, T.amber, 4, p, 420);
    if (o.glasses) glow(() => { ctx.beginPath(); ctx.arc(-16, -54, 13, 0, TAU); ctx.moveTo(29, -54); ctx.arc(16, -54, 13, 0, TAU); ctx.moveTo(-3, -54); ctx.lineTo(3, -54); }, T.amber, 3, p, 200);
    if (o.cap) glow(() => { ctx.beginPath(); ctx.moveTo(-62, -86); ctx.lineTo(0, -108); ctx.lineTo(62, -86); ctx.lineTo(0, -66); ctx.closePath(); ctx.moveTo(44, -84); ctx.lineTo(44, -50); }, T.amber, 4, p, 360); }); },
  gavel(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.save(); ctx.rotate(-0.5); ctx.beginPath(); ctx.roundRect(-70, -34, 100, 58, 14); ctx.moveTo(26, -4); ctx.lineTo(90, 60); ctx.restore(); }, T.amber, 4.5, p, 420); glow(() => { ctx.beginPath(); ctx.roundRect(-90, 70, 150, 26, 10); }, T.fog, 4, p, 360); }); },
  magnifier(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(-12, -12, 44, 0, TAU); ctx.moveTo(20, 20); ctx.lineTo(62, 62); }, T.amber, 5, p, 400); }); },
  flask(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(-26, -90); ctx.lineTo(26, -90); ctx.lineTo(26, -30); ctx.lineTo(80, 70); ctx.quadraticCurveTo(88, 90, 66, 90); ctx.lineTo(-66, 90); ctx.quadraticCurveTo(-88, 90, -80, 70); ctx.lineTo(-26, -30); ctx.closePath(); }, T.fog, 4.5, p, 700); if (p > 0.8) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = T.amber; ctx.beginPath(); ctx.moveTo(-50, 30 + Math.sin(t * 3) * 3); ctx.lineTo(50, 30 + Math.sin(t * 3) * 3); ctx.lineTo(74, 70); ctx.lineTo(-74, 70); ctx.closePath(); ctx.fill(); ctx.restore(); } }); },
  room(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, -130); ctx.moveTo(-34, -112); ctx.quadraticCurveTo(0, -150, 34, -112); ctx.closePath(); ctx.moveTo(-20, -120); ctx.lineTo(-90, 10); ctx.moveTo(20, -120); ctx.lineTo(90, 10); }, T.amber, 3.5, p, 700); glow(() => { ctx.beginPath(); ctx.roundRect(-120, 10, 240, 26, 8); ctx.moveTo(-90, 36); ctx.lineTo(-90, 90); ctx.moveTo(90, 36); ctx.lineTo(90, 90); ctx.roundRect(-192, 20, 48, 40, 8); ctx.roundRect(144, 20, 48, 40, 8); }, T.fog, 4, p, 900); }); },
  eye(x, y, s, p = 1, look = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -90, 110, 0); ctx.quadraticCurveTo(0, 90, -110, 0); ctx.closePath(); }, T.fog, 4.5, p, 700); glow(() => { ctx.beginPath(); ctx.arc(look, 0, 44, 0, TAU); }, T.amber, 4.5, p, 300); if (p > 0.7) { ctx.fillStyle = T.amber; ctx.beginPath(); ctx.arc(look, 0, 20, 0, TAU); ctx.fill(); } }); },
  gauge(x, y, s, p = 1, v = 0.5, wob = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(0, 40, 130, Math.PI, 0); ctx.closePath(); }, T.fog, 4.5, p, 700); glow(() => { ctx.beginPath(); ctx.arc(0, 40, 105, Math.PI * 1.02, Math.PI * 1.98); }, T.amberD, 10, p, 400, 0.5); const a = Math.PI + clamp(v + Math.sin(wob) * 0.12) * Math.PI; glow(() => { ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(Math.cos(a) * 100, 40 + Math.sin(a) * 100); }, T.amber, 5, p, 140); }); },
  heart(x, y, s, p = 1, col = T.brick) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-120, -20, -60, -90, 0, -34); ctx.bezierCurveTo(60, -90, 120, -20, 0, 60); ctx.closePath(); }, col, 5, p, 600); }); },
  coin(x, y, s, p = 1, squash = 1) { tr(x, y, s, () => { ctx.scale(squash, 1); glow(() => { ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.moveTo(60, 0); ctx.arc(0, 0, 60, 0, TAU); }, T.amber, 4.5, p, 700); }); },
  pages(x, y, s, p = 1, spread = 1, n = 4) { tr(x, y, s, () => { for (let i = n - 1; i >= 0; i--) { ctx.save(); ctx.translate((i - (n - 1) / 2) * 56 * spread, (i % 2 ? 8 : -8) * spread); ctx.rotate((i - (n - 1) / 2) * 0.12 * spread); dark(0.7); ctx.beginPath(); ctx.roundRect(-70, -92, 140, 184, 12); ctx.fill(); glow(() => { ctx.beginPath(); ctx.roundRect(-70, -92, 140, 184, 12); for (let j = 0; j < 5; j++) { ctx.moveTo(-44, -58 + j * 28); ctx.lineTo(j % 2 ? 26 : 44, -58 + j * 28); } }, i === 0 ? T.amber : T.fog, 3.5, p, 900); ctx.restore(); } }); },
  qmark(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); }, T.amber, 5, p, 700); if (p > 0.6) { ctx.font = font('num', 170); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillStyle = T.amber; ctx.globalAlpha = fade(p, 0.6, 0.4); ctx.fillText('؟', 0, 14); } }); },
};
/** a grid of small glowing dots = people. k = filled fraction */
export function dots(x, y, w, h, k, col = T.amber) { const gap = 28, cols = Math.floor(w / gap), rows = Math.floor(h / gap), n = cols * rows, m = Math.floor(n * clamp(k)); for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i % cols) * gap + gap / 2, cy = y - h / 2 + Math.floor(i / cols) * gap + gap / 2; ctx.beginPath(); ctx.arc(cx, cy, i < m ? 7 : 4.5, 0, TAU); ctx.fillStyle = i < m ? col : `rgba(${RGB.mist},.22)`; if (i < m && i > m - 40) { ctx.globalAlpha = 0.35; ctx.arc(cx, cy, 14, 0, TAU); } ctx.fill(); ctx.globalAlpha = 1; } }
/** a glowing bar (stroke + faint fill) */
export function bar(x, base, w, h, col, p = 1) { if (h * p <= 1) return; const y = base - h * p; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h * p, 18); ctx.fill(); ctx.restore(); glow(() => { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h * p, 18); }, col, 5, 1, 1200); }

// ───────────── text, tags, cards ─────────────
/** text with the style's fonts. o: { f: 'cap'|'body'|'num'|'note'|'lat', col, align, glow, sc, rot } */
export function text(s, x, y, size, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(sc, sc);
  ctx.font = font(o.f || 'cap', size); ctx.letterSpacing = '0px'; ctx.direction = isRTL(s) ? 'rtl' : 'ltr'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.glow) { const a0 = ctx.globalAlpha; ctx.globalAlpha = 0.25 * a0; ctx.strokeStyle = lc(o.col || T.amber); ctx.lineWidth = size * 0.09; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); ctx.globalAlpha = a0; }
  ctx.fillStyle = o.raw ? (o.col || T.fog) : lc(o.col || T.fog); ctx.fillText(s, 0, 0); ctx.restore();
}
export const num = (v, x, y, size, col = T.amber, sc = 1) => text(Math.round(v).toLocaleString('en-US'), x, y, size, { f: 'num', col, sc, glow: true });
/** a label tag: kind 'dark' (default), 'amber', 'red', 'paper' */
export function tag(s, x, y, size, kind = 'dark', sc = 1, rot = 0, light = false) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = font(/[\u0600-\u06FF]/.test(s) ? 'cap' : 'lat', size); ctx.letterSpacing = '0px';
  const w = ctx.measureText(s).width + size * 1.2, h = size * 1.7; const K = { dark: [light ? `rgba(${RGB.ink},.85)` : `rgba(${RGB.glass},.72)`, T.fog, `rgba(${RGB.mist},.35)`], amber: [T.amber, THEME.ink ? T.cream : T.ink, 'rgba(0,0,0,0)'], red: [T.brick, '#F6EDE0', 'rgba(0,0,0,0)'], paper: [T.paper, T.ink, 'rgba(0,0,0,0)'] }[kind];
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillStyle = K[0]; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, kind === 'paper' ? 8 : h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = K[2]; ctx.stroke(); ctx.fillStyle = K[1]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = isRTL(s) ? 'rtl' : 'ltr'; ctx.fillText(s, 0, size * 0.05); ctx.restore();
}
/** an evidence card (paper, torn bottom edge, optional pin). content: { big, title, sub } */
export function card(x, y, w, h, rot, sc, c = {}) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = T.paper; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2 - 12);
  for (let i = 0; i <= 18; i++) ctx.lineTo(w / 2 - (w / 18) * i, h / 2 - (i % 2 ? 0 : 12) - (i % 3) * 2); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  if (c.big) text(c.big, 0, -h * 0.08, c.bigSize || 150, { f: 'num', col: T.ink }); if (c.title) text(c.title, 0, h * 0.26, c.titleSize || 44, { f: 'cap', col: T.ink }); if (c.sub) text(c.sub, 0, h * 0.40, 26, { f: 'lat', col: '#4A4034' });
  if (c.pin !== false) pin(0, -h / 2 + 2, 1 / 1); ctx.restore();
}
export function pin(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; ctx.fillStyle = T.brick; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-4, -4, 4, 0, TAU); ctx.fill(); ctx.restore(); }
/** red thread from a to b, drawn on by p (0..1) */
export function thread(a, b, p = 1, sag = 60, col = T.brick) {
  if (p <= 0) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2; ctx.setLineDash([L, L * 2]); ctx.lineDashOffset = L * (1 - eio(p)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke(); ctx.restore(); if (p > 0.02) pin(a[0], a[1]); if (p > 0.98) pin(b[0], b[1]);
}
/** a figure label: leader line + small SG Kara note ("شکل ۱ · ..."). from -> to is the leader, the text sits at `to` */
export function fig(s, from, to, p = 1, align = 'right', light = false) {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha = fade(p, 0, 1); ctx.strokeStyle = light ? `rgba(${RGB.ink},.55)` : `rgba(${RGB.fog},.5)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(lerp(from[0], to[0], eo(p)), lerp(from[1], to[1], eo(p))); ctx.stroke();
  text(s, to[0] + (align === 'right' ? 6 : -6), to[1] - 16, 34, { f: 'note', col: light ? T.navy : T.fog, align }); ctx.restore();
}
/** a claim that gets struck out in red (a wrong theory). p = how much of the strike is drawn */
export function claim(s, x, y, p = 0, sc = 1, rot = 0.04, light = false) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = font('body', 44); const w = ctx.measureText(s).width + 70; ctx.fillStyle = light ? `rgba(${RGB.ink},.08)` : `rgba(${RGB.fog},.08)`; ctx.beginPath(); ctx.roundRect(-w / 2, -58, w, 116, 18); ctx.fill();
  text(s, 0, 4, 44, { f: 'body', col: light ? T.navy : T.fog }); if (p > 0) { ctx.strokeStyle = T.brick; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 - 12, 8); ctx.lineTo(lerp(-w / 2 - 12, w / 2 + 12, eo(p)), 8 - 20 * eo(p)); ctx.stroke(); } ctx.restore();
}
export function stamp(s, x, y, sc = 1, rot = -0.12, col = T.brick) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.92; ctx.strokeStyle = col;
  // the frame is fitted to the text: 300x124 for a short stamp; wider, then two lines, for a long one; shrunk as a whole beyond 640
  const size = 62, W1 = (v) => ctx.measureText(v).width; ctx.font = font('num', size); ctx.letterSpacing = '0px'; let lines = [String(s)];
  const ws = String(s).split(' ');
  if (ws.length > 1 && W1(s) > 360) { let best = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(W1(a), W1(b)); if (!best || m < best.m) best = { a, b, m }; } lines = [best.a, best.b]; }
  const lh = size * 1.1, bw = Math.max(300, Math.max(...lines.map(W1)) + 70), bh = 124 + (lines.length - 1) * lh, k = Math.min(1, 640 / bw); ctx.scale(k, k);
  ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 16); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-bw / 2 + 10, -bh / 2 + 10, bw - 20, bh - 20, 10); ctx.stroke();
  lines.forEach((ln, i) => text(ln, 0, 6 + (i - (lines.length - 1) / 2) * lh, size, { f: 'num', col }));
  ctx.restore();
}
