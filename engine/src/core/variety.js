// variety.js - the wide variety kit: more of the SAME language (fog night, thin glowing line-art, amber accent, brick red only for
// clues / thread / rejection), so two videos never look like copies of each other, and a 10-minute video never repeats itself.
//   1. makeVariety(seed)  seeded no-repeat picker (icons, doodles, layouts, graphics) + this video's profile (texture, light pool, transitions)
//   2. backdrop()         the world's background plus the video's texture and light pool
//   3. trans()            transitions between shots (mist, block, ink, paper, iris, grid, page, thread)
//   4. ic.*               24 line-art icons (art.* in world.js has 14)
//   5. doodle() / sticky()  hand-made marks and notes
//   6. motion graphics    lineChart, donut, shareBar, network, timeline, ledger, orbit, venn, pyramid, flow, kinetic, roll
//   7. layout()           anchor sets for 16:9 (right-to-left reading: the first item sits on the RIGHT)
import { ctx, W, H, Z, RES, clamp, lerp, seg, eo, eio, eob, TAU, isRTL } from './lib.js';
import { THEME } from '../theme.js';
import { T, TINTS, glow, text, tag, pop, fade, font, art, bg, bgBase, mistLayer, mistWipe, lc, RGB } from './world.js';

// ───────────── 1. seeded no-repeat picker ─────────────
export const ICONS = ['scales', 'book', 'clock', 'lock', 'key', 'chain', 'megaphone', 'flag', 'bulb', 'hourglass', 'mask', 'building', 'compass', 'dice', 'scroll', 'crowd', 'wall', 'ladder', 'bridge', 'handshake', 'phone', 'chart', 'shield', 'map'];
export const DOODLES = ['underline', 'loop', 'arrow', 'bracket', 'burst', 'sparks', 'tape', 'clip', 'ring', 'check', 'cross', 'hatch'];
export const TRANS = ['mist', 'block', 'ink', 'paper', 'iris', 'grid', 'page', 'thread'];
export const TEXTURES = ['plain', 'graph', 'contour', 'rules', 'dots', 'blueprint'];
export const LAYOUTS = ['row', 'split', 'triad', 'diagonal', 'grid', 'stairs', 'ring', 'hero'];
export const GRAPHICS = ['lineChart', 'donut', 'shareBar', 'network', 'timeline', 'ledger', 'orbit', 'venn', 'pyramid', 'flow', 'kinetic', 'roll'];

export function makeVariety(seed = 1) {
  let s = (seed * 2654435761) >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const decks = {}, last = {}, log = [];
  /** deal the next item of `list` for category `cat`: no repeat until the whole list was used, never the same twice in a row */
  const pick = (cat, list) => {
    let d = decks[cat] || (decks[cat] = []);
    if (!d.length) { d.push(...shuffle(list)); if (d.length > 1 && d[d.length - 1] === last[cat]) d.unshift(d.pop()); }
    const v = d.pop(); last[cat] = v; log.push([cat, v]); return v;
  };
  const pools = [[0.82, 0.1], [0.2, 0.14], [0.5, 0.05], [0.12, 0.8], [0.88, 0.8], [0.5, 0.5]];
  const profile = { texture: TEXTURES[Math.floor(r() * TEXTURES.length)], pool: pools[Math.floor(r() * pools.length)], mist: 0.7 + r() * 0.7, tilt: r() < 0.5 ? 1 : -1, trans: shuffle(TRANS.slice(1)) };
  let ti = 0;
  return {
    seed, profile, log, rand: r, shuffle, pick,
    icon: () => pick('icon', ICONS), doodle: () => pick('doodle', DOODLES), layout: () => pick('layout', LAYOUTS), graphic: () => pick('graphic', GRAPHICS),
    /** the transition for the next shot: mostly mist (the style's signature), every 2nd-3rd shot one of the others, in this video's own order */
    nextTrans: () => (ti++ % 3 === 2 ? profile.trans[Math.floor(ti / 3) % profile.trans.length] : 'mist'),
  };
}

// ───────────── 2. backdrop ─────────────
const mkc = (w, h) => (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : globalThis.__makeCanvas(w, h));
const TEX = {};
function texture(kind, light) {
  const k = kind + light; if (TEX[k]) return TEX[k]; const c = mkc(W, H), g = c.getContext('2d'); const ink = light ? '20,26,51' : '232,238,240';
  g.lineWidth = 2; g.strokeStyle = `rgba(${ink},.085)`; g.fillStyle = `rgba(${ink},.10)`;
  if (kind === 'graph') { for (let x = 0; x <= W; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  if (kind === 'rules') { g.strokeStyle = `rgba(${ink},.07)`; for (let y = 120; y < H; y += 84) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.strokeStyle = `rgba(${RGB.brick},.18)`; g.beginPath(); g.moveTo(W - 150, 0); g.lineTo(W - 150, H); g.stroke(); }
  if (kind === 'dots') { for (let x = 45; x < W; x += 90) for (let y = 45; y < H; y += 90) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  if (kind === 'contour') { g.strokeStyle = `rgba(${ink},.07)`; for (let i = 1; i < 16; i++) { g.beginPath(); for (let a = 0; a <= TAU + 0.05; a += 0.08) { const rr_ = i * 64 * (1 + 0.12 * Math.sin(a * 3 + i * 0.7) + 0.06 * Math.sin(a * 5 - i)); const x = W * 0.62 + Math.cos(a) * rr_ * 1.15, y = H * 0.42 + Math.sin(a) * rr_ * 1.35; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  if (kind === 'blueprint') { g.strokeStyle = `rgba(${ink},.05)`; for (let i = -H; i < W; i += 70) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke(); } g.strokeStyle = `rgba(${ink},.18)`; g.lineWidth = 3; for (const [x, y, a, b] of [[60, 60, 1, 1], [W - 60, 60, -1, 1], [60, H - 60, 1, -1], [W - 60, H - 60, -1, -1]]) { g.beginPath(); g.moveTo(x, y + b * 70); g.lineTo(x, y); g.lineTo(x + a * 70, y); g.stroke(); } }
  return (TEX[k] = c);
}
const BD = {};
/** the world's background plus this video's texture and light pool (one cached image per world + texture + pool, then only the mist moves). light = paper world, tint = a TINTS colour (tint world) */
export function backdrop(t, light = false, prof = null, tint = null) {
  const key = `${light}|${tint}|${prof ? prof.texture + prof.pool.join(',') : ''}`;
  if (!BD[key]) {
    const c = mkc(W, H), g = c.getContext('2d'); g.drawImage(bgBase(light, tint), 0, 0);
    if (prof) { if (prof.texture !== 'plain') g.drawImage(texture(prof.texture, light), 0, 0); const [px, py] = prof.pool; if (px !== 0.82 || py !== 0.1) { const gr = g.createRadialGradient(px * W, py * H, 0, px * W, py * H, W * 0.55); gr.addColorStop(0, light ? `rgba(${RGB.amber},.20)` : `rgba(${RGB.amber},.13)`); gr.addColorStop(1, `rgba(${RGB.amber},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); } }
    BD[key] = c;
  }
  ctx.save(); ctx.setTransform(RES, 0, 0, RES, 0, 0); ctx.drawImage(BD[key], 0, 0); mistLayer(t, light); ctx.restore();   // the backdrop ignores the shot's push-in: no per-frame resampling, and the fog stays still behind the moving figures
}

// ───────────── 3. transitions ─────────────
/** draw at the START of a shot, on top of it (lt = local time). kind: one of TRANS. d = duration. tint = colour for the 'block' wipe */
export function trans(kind, lt, light = false, d = 0.7, tint = null) {
  if (kind === 'mist' || !kind) return mistWipe(lt, light, d);
  if (lt >= d) return; const k = 1 - eio(lt / d), cover = light ? THEME.bg.coverLight : T.night; ctx.save(); ctx.fillStyle = cover;
  if (kind === 'block') { // a flat colour field slides across from the right (explainer-style scene change)
    ctx.fillStyle = tint || TINTS.teal; ctx.fillRect(0, 0, W * k, H); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(W * k - 14, 0, 14, H); }
  else if (kind === 'ink') { const x = W * k; ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - x, 0); for (let y = 0; y <= H; y += 40) ctx.lineTo(W - x + Math.sin(y * 0.012 + lt * 6) * 70 * k + Math.sin(y * 0.03) * 25 * k, y); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); }
  else if (kind === 'paper') { const x = W * k; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = T.paper; ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - x, 0); for (let y = 0; y <= H; y += 48) ctx.lineTo(W - x - (y % 96 ? 0 : 14), y); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); }
  else if (kind === 'iris') { const R = Math.hypot(W, H) / 2 + 40; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, (1 - k) * R, 0, TAU, true); ctx.fill('evenodd'); ctx.strokeStyle = T.amber; ctx.globalAlpha = 0.7 * k; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, H / 2, (1 - k) * R, 0, TAU); ctx.stroke(); }
  else if (kind === 'grid') { const sz = 120, nx = Math.ceil(W / sz), ny = Math.ceil(H / sz); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const dl = ((nx - 1 - i) + j) / (nx + ny), a = clamp((k - dl * 0.6) / 0.4); if (a > 0) { const q = eio(a); ctx.fillRect(i * sz + (sz * (1 - q)) / 2, j * sz + (sz * (1 - q)) / 2, sz * q + 1, sz * q + 1); } } }
  else if (kind === 'page') { const x = W * (1 - eio(lt / d)); ctx.fillRect(0, 0, W - x + 2, H); const g = ctx.createLinearGradient(W - x, 0, W - x + 160, 0); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(W - x, 0, 160, H); }
  else if (kind === 'thread') { ctx.globalAlpha = k; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.strokeStyle = T.brick; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = clamp(lt / (d * 0.7) - i * 0.08); if (p <= 0) continue; const y0 = 100 + i * 220; ctx.globalAlpha = 1 - clamp((lt - d * 0.5) / (d * 0.5)); ctx.beginPath(); ctx.moveTo(W + 20, y0); ctx.quadraticCurveTo(W / 2, y0 + 120 * (i % 2 ? -1 : 1), lerp(W + 20, -20, eo(p)), y0 - 60 + i * 24); ctx.stroke(); } }
  ctx.restore();
}

// ───────────── 4. icons ─────────────
const tr = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
const A = (p, f, col = T.amber, w = 4.5, L = 700) => glow(f, col, w, p, L);
const P = (f) => () => { ctx.beginPath(); f(); };
const path = (...fs) => P(() => fs.forEach((f) => f()));
export const ic = {
  scales(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { const a = Math.sin(t * 1.6) * 0.07; A(p, P(() => { ctx.moveTo(0, -110); ctx.lineTo(0, 100); ctx.moveTo(-50, 100); ctx.lineTo(50, 100); }), T.fog); ctx.save(); ctx.translate(0, -100); ctx.rotate(a); A(p, P(() => { ctx.moveTo(-120, 0); ctx.lineTo(120, 0); for (const sx of [-120, 120]) { ctx.moveTo(sx, 0); ctx.lineTo(sx - 36, 90); ctx.moveTo(sx, 0); ctx.lineTo(sx + 36, 90); ctx.moveTo(sx - 46, 90); ctx.quadraticCurveTo(sx, 140, sx + 46, 90); ctx.closePath(); } })); ctx.restore(); }); },
  book(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(0, -60); ctx.quadraticCurveTo(-70, -90, -130, -70); ctx.lineTo(-130, 70); ctx.quadraticCurveTo(-70, 50, 0, 80); ctx.quadraticCurveTo(70, 50, 130, 70); ctx.lineTo(130, -70); ctx.quadraticCurveTo(70, -90, 0, -60); ctx.moveTo(0, -60); ctx.lineTo(0, 80); for (let i = 0; i < 3; i++) { ctx.moveTo(-100, -40 + i * 26); ctx.lineTo(-30, -34 + i * 26); } }), T.fog); }); },
  clock(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.arc(0, 0, 100, 0, TAU); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.moveTo(Math.cos(a) * 86, Math.sin(a) * 86); ctx.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); } }), T.fog); A(p, P(() => { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * 0.5) * 60, -Math.cos(t * 0.5) * 60); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * 6) * 80, -Math.cos(t * 6) * 80); }), T.amber, 5, 300); }); },
  lock(x, y, s, p = 1, open = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.roundRect(-70, -10, 140, 110, 16); ctx.moveTo(-44, -10); ctx.lineTo(-44, -50 - open * 26); ctx.arc(0, -50 - open * 26, 44, Math.PI, 0); ctx.lineTo(44, open ? -10 - 26 * open : -10); }), T.fog); A(p, P(() => { ctx.arc(0, 40, 12, 0, TAU); ctx.moveTo(0, 52); ctx.lineTo(0, 72); }), T.amber, 4, 200); }); },
  key(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.arc(-70, 0, 42, 0, TAU); ctx.moveTo(-28, 0); ctx.lineTo(120, 0); ctx.moveTo(84, 0); ctx.lineTo(84, 34); ctx.moveTo(110, 0); ctx.lineTo(110, 26); }), T.amber, 5, 600); }); },
  chain(x, y, s, p = 1, br = 0) { tr(x, y, s, () => { for (let i = 0; i < 3; i++) { const gap = br * (i === 1 ? 26 : 0); A(p, P(() => { ctx.save(); ctx.translate(-110 + i * 110 + (i === 2 ? gap : 0) - (i === 0 ? gap : 0), 0); ctx.roundRect(-70, -36, 140, 72, 36); ctx.restore(); }), i === 1 && br ? T.brick : T.fog, 4.5, 520); } }); },
  megaphone(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-100, -34); ctx.lineTo(-40, -34); ctx.lineTo(80, -100); ctx.lineTo(80, 100); ctx.lineTo(-40, 34); ctx.lineTo(-100, 34); ctx.closePath(); ctx.moveTo(-70, 34); ctx.lineTo(-56, 90); ctx.lineTo(-26, 90); ctx.lineTo(-30, 40); }), T.fog); for (let i = 0; i < 3; i++) glow(P(() => ctx.arc(80, 0, 50 + i * 34 + (Math.sin(t * 4 - i) + 1) * 4, -0.7, 0.7)), T.amber, 4, p, 200, 1 - i * 0.25); }); },
  flag(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-60, 120); ctx.lineTo(-60, -110); }), T.fog, 5, 300); A(p, P(() => { ctx.moveTo(-60, -104); for (let i = 0; i <= 20; i++) ctx.lineTo(-60 + i * 8, -104 + Math.sin(i * 0.5 - t * 3) * 10 + i * 0.4); for (let i = 20; i >= 0; i--) ctx.lineTo(-60 + i * 8, -26 + Math.sin(i * 0.5 - t * 3) * 10 + i * 0.4); ctx.closePath(); }), T.amber, 4.5, 700); }); },
  bulb(x, y, s, p = 1, on = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-36, 60); ctx.bezierCurveTo(-36, 20, -86, 0, -86, -50); ctx.arc(0, -50, 86, Math.PI, 0); ctx.bezierCurveTo(86, 0, 36, 20, 36, 60); ctx.closePath(); ctx.moveTo(-34, 84); ctx.lineTo(34, 84); ctx.moveTo(-24, 108); ctx.lineTo(24, 108); }), T.fog); if (on > 0) for (let i = 0; i < 7; i++) { const a = -Math.PI + (i / 6) * Math.PI; glow(P(() => { ctx.moveTo(Math.cos(a) * 118, -50 + Math.sin(a) * 118); ctx.lineTo(Math.cos(a) * 150, -50 + Math.sin(a) * 150); }), T.amber, 4, p * on, 60); } }); },
  hourglass(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-70, -110); ctx.lineTo(70, -110); ctx.lineTo(8, 0); ctx.lineTo(70, 110); ctx.lineTo(-70, 110); ctx.lineTo(-8, 0); ctx.closePath(); }), T.fog); const k = (t * 0.3) % 1; ctx.save(); ctx.fillStyle = T.amber; ctx.globalAlpha = 0.5 * p; ctx.fillRect(-4, -4, 8, 90 * k); ctx.beginPath(); ctx.moveTo(-50 + 40 * k, -96); ctx.lineTo(50 - 40 * k, -96); ctx.lineTo(0, -20); ctx.fill(); ctx.restore(); }); },
  mask(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-100, -70); ctx.quadraticCurveTo(0, -110, 100, -70); ctx.quadraticCurveTo(110, 50, 0, 110); ctx.quadraticCurveTo(-110, 50, -100, -70); ctx.moveTo(-70, -20); ctx.quadraticCurveTo(-46, -40, -22, -20); ctx.quadraticCurveTo(-46, 0, -70, -20); ctx.moveTo(22, -20); ctx.quadraticCurveTo(46, -40, 70, -20); ctx.quadraticCurveTo(46, 0, 22, -20); ctx.moveTo(-40, 50); ctx.quadraticCurveTo(0, 80, 40, 50); }), T.fog); }); },
  building(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-110, 110); ctx.lineTo(110, 110); ctx.moveTo(-100, 110); ctx.lineTo(-100, -20); ctx.moveTo(100, 110); ctx.lineTo(100, -20); ctx.moveTo(-120, -20); ctx.lineTo(0, -100); ctx.lineTo(120, -20); ctx.closePath(); for (const cx of [-60, 0, 60]) { ctx.moveTo(cx, 110); ctx.lineTo(cx, -10); } }), T.fog, 4.5, 1200); }); },
  compass(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => ctx.arc(0, 0, 104, 0, TAU)), T.fog); ctx.save(); ctx.rotate(Math.sin(t * 1.2) * 0.5 + 0.6); A(p, P(() => { ctx.moveTo(0, -80); ctx.lineTo(22, 0); ctx.lineTo(0, 80); ctx.lineTo(-22, 0); ctx.closePath(); ctx.moveTo(0, -80); ctx.lineTo(0, 0); }), T.amber, 4.5, 500); ctx.restore(); }); },
  dice(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { ctx.rotate(Math.sin(t * 2) * 0.15); A(p, P(() => { ctx.roundRect(-80, -80, 160, 160, 26); for (const [a, b] of [[-36, -36], [36, -36], [0, 0], [-36, 36], [36, 36]]) { ctx.moveTo(a + 9, b); ctx.arc(a, b, 9, 0, TAU); } }), T.fog, 4.5, 900); }); },
  scroll(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.roundRect(-84, -100, 168, 200, 12); ctx.moveTo(-84, -100); ctx.arc(-84, -118, 18, Math.PI / 2, Math.PI * 1.5 + 0.2); for (let i = 0; i < 5; i++) { ctx.moveTo(-52, -60 + i * 34); ctx.lineTo(52 - (i === 4 ? 40 : 0), -60 + i * 34); } }), T.fog, 4, 1100); }); },
  crowd(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { for (const [dx, dy, k, c] of [[-80, 20, 0.8, T.fog], [80, 20, 0.8, T.fog], [0, 0, 1, T.amber]]) { const b = Math.sin(t * 2 + dx) * 3; A(p, P(() => { ctx.arc(dx, dy - 52 * k + b, 30 * k, 0, TAU); ctx.moveTo(dx - 52 * k, dy + 72 * k); ctx.quadraticCurveTo(dx, dy - 10 * k + b, dx + 52 * k, dy + 72 * k); }), c, 4, 360); } }); },
  wall(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.roundRect(-130, -90, 260, 180, 8); for (let r = 1; r < 4; r++) { ctx.moveTo(-130, -90 + r * 45); ctx.lineTo(130, -90 + r * 45); } for (let r = 0; r < 4; r++) for (let c = 1; c < 4; c++) { const off = r % 2 ? 32 : 0; const xx = -130 + c * 65 - off; if (xx > -128 && xx < 128) { ctx.moveTo(xx, -90 + r * 45); ctx.lineTo(xx, -45 + r * 45); } } }), T.fog, 4, 1800); }); },
  ladder(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-50, 120); ctx.lineTo(-30, -120); ctx.moveTo(50, 120); ctx.lineTo(30, -120); for (let i = 0; i < 6; i++) { const yy = 90 - i * 40, k = (yy + 120) / 240; ctx.moveTo(-50 + 20 * (1 - k), yy); ctx.lineTo(50 - 20 * (1 - k), yy); } }), T.fog, 4.5, 800); }); },
  bridge(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-150, 40); ctx.lineTo(150, 40); ctx.moveTo(-150, 10); ctx.quadraticCurveTo(0, -150, 150, 10); for (let i = -4; i <= 4; i++) { const px = i * 33, py = 10 + (-160 * (1 - (px / 150) * (px / 150))) / 2 * 1; ctx.moveTo(px, 40); ctx.lineTo(px, Math.min(30, 10 - 140 * (1 - (px / 150) ** 2) * 0.5 + 0)); } ctx.moveTo(-150, 40); ctx.lineTo(-150, 110); ctx.moveTo(150, 40); ctx.lineTo(150, 110); }), T.fog, 4.5, 1000); }); },
  handshake(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-130, -20); ctx.lineTo(-70, -50); ctx.lineTo(0, -20); ctx.lineTo(70, -50); ctx.lineTo(130, -20); ctx.lineTo(100, 60); ctx.lineTo(40, 70); ctx.lineTo(0, 40); ctx.lineTo(-40, 70); ctx.lineTo(-100, 60); ctx.closePath(); ctx.moveTo(-20, -10); ctx.lineTo(30, 30); ctx.moveTo(10, -10); ctx.lineTo(50, 24); }), T.fog, 4.5, 1000); }); },
  phone(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { A(p, P(() => { ctx.roundRect(-60, -110, 120, 220, 24); ctx.moveTo(-26, -88); ctx.lineTo(26, -88); ctx.moveTo(-14, 90); ctx.lineTo(14, 90); }), T.fog, 4.5, 800); for (let i = 0; i < 3; i++) { const a = clamp(Math.sin(t * 3 - i * 0.8) * 0.5 + 0.5); glow(P(() => { ctx.roundRect(-36, -60 + i * 46, 72, 32, 10); }), T.amber, 3, p, 220, 0.4 + 0.6 * a); } }); },
  chart(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-110, -90); ctx.lineTo(-110, 90); ctx.lineTo(120, 90); }), T.fog, 4.5, 500); A(p, P(() => { ctx.moveTo(-90, 60); ctx.lineTo(-40, 10); ctx.lineTo(0, 36); ctx.lineTo(60, -40); ctx.lineTo(110, -70); }), T.amber, 5, 400); }); },
  shield(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(0, -110); ctx.lineTo(90, -76); ctx.quadraticCurveTo(96, 50, 0, 116); ctx.quadraticCurveTo(-96, 50, -90, -76); ctx.closePath(); ctx.moveTo(-34, 4); ctx.lineTo(-8, 34); ctx.lineTo(38, -22); }), T.fog, 4.5, 900); }); },
  map(x, y, s, p = 1) { tr(x, y, s, () => { A(p, P(() => { ctx.moveTo(-120, -80); ctx.lineTo(-40, -60); ctx.lineTo(40, -80); ctx.lineTo(120, -60); ctx.lineTo(120, 80); ctx.lineTo(40, 60); ctx.lineTo(-40, 80); ctx.lineTo(-120, 60); ctx.closePath(); ctx.moveTo(-40, -60); ctx.lineTo(-40, 80); ctx.moveTo(40, -80); ctx.lineTo(40, 60); }), T.fog, 4, 900); A(p, P(() => { ctx.arc(20, -10, 14, 0, TAU); ctx.moveTo(20, 4); ctx.lineTo(20, 36); }), T.brick, 4, 200); }); },
};

// ───────────── 5. doodles and stickers ─────────────
/** a hand-made mark. kind: DOODLES. (x, y) = centre, s = size, p = draw-on 0..1, col = colour */
export function doodle(kind, x, y, s = 1, p = 1, col = T.amber) {
  if (p <= 0) return; tr(x, y, s, () => {
    if (kind === 'underline') A(p, P(() => { ctx.moveTo(-150, 6); ctx.bezierCurveTo(-90, -10, -40, 20, 10, 2); ctx.bezierCurveTo(60, -12, 100, 14, 150, 0); }), col, 5, 360);
    else if (kind === 'loop') A(p, P(() => { ctx.moveTo(-120, 10); ctx.bezierCurveTo(-140, -80, 100, -90, 130, -10); ctx.bezierCurveTo(150, 80, -110, 90, -130, -4); ctx.bezierCurveTo(-136, -40, -80, -70, -40, -76); }), col, 5, 900);
    else if (kind === 'arrow') A(p, P(() => { ctx.moveTo(-100, 40); ctx.bezierCurveTo(-60, -60, 40, -70, 90, -10); ctx.moveTo(60, -22); ctx.lineTo(92, -8); ctx.lineTo(76, 24); }), col, 5, 420);
    else if (kind === 'bracket') A(p, P(() => { ctx.moveTo(-30, -110); ctx.quadraticCurveTo(-70, -110, -70, -70); ctx.lineTo(-70, -16); ctx.quadraticCurveTo(-70, 0, -90, 0); ctx.quadraticCurveTo(-70, 0, -70, 16); ctx.lineTo(-70, 70); ctx.quadraticCurveTo(-70, 110, -30, 110); }), col, 5, 420);
    else if (kind === 'burst') for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r0 = 40 + (i % 2) * 8, r1 = 82 + (i % 2) * 24; glow(P(() => { ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }), col, 4, clamp(p * 1.4 - (i % 3) * 0.1), 80); }
    else if (kind === 'sparks') for (const [dx, dy, k] of [[-50, 20, 1], [30, -40, 0.7], [70, 40, 0.5]]) A(clamp(p * 1.3 - (k < 1 ? 0.2 : 0)), P(() => { ctx.save(); ctx.translate(dx, dy); ctx.scale(k, k); ctx.moveTo(0, -34); ctx.quadraticCurveTo(0, 0, 34, 0); ctx.quadraticCurveTo(0, 0, 0, 34); ctx.quadraticCurveTo(0, 0, -34, 0); ctx.quadraticCurveTo(0, 0, 0, -34); ctx.restore(); }), col, 4, 240);
    else if (kind === 'tape') { ctx.save(); ctx.rotate(-0.12); ctx.globalAlpha = 0.85 * p; ctx.fillStyle = `rgba(${RGB.paper},.55)`; ctx.beginPath(); ctx.moveTo(-90, -26); for (let i = 0; i <= 6; i++) ctx.lineTo(-90 + (i % 2) * 6, -26 + i * 8.7); ctx.lineTo(90, 26); for (let i = 6; i >= 0; i--) ctx.lineTo(90 - (i % 2) * 6, 26 - i * 8.7); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (kind === 'clip') A(p, P(() => { ctx.moveTo(-20, -100); ctx.lineTo(-20, 70); ctx.arc(0, 70, 20, Math.PI, 0, true); ctx.lineTo(20, -70); ctx.arc(0, -70, 40, 0, Math.PI, true); ctx.lineTo(-40, 76); }), T.mist, 5, 700);
    else if (kind === 'ring') { ctx.save(); ctx.globalAlpha = 0.5 * p; ctx.strokeStyle = T.amberD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 66, 0.3, TAU - 0.5); ctx.stroke(); ctx.globalAlpha = 0.22 * p; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(2, 2, 74, 0, TAU - 1); ctx.stroke(); ctx.restore(); }
    else if (kind === 'check') A(p, P(() => { ctx.moveTo(-60, 4); ctx.lineTo(-20, 48); ctx.lineTo(70, -56); }), T.ok || col, 9, 240);
    else if (kind === 'cross') A(p, P(() => { ctx.moveTo(-50, -50); ctx.lineTo(50, 50); ctx.moveTo(50, -50); ctx.lineTo(-50, 50); }), T.brick, 9, 160);
    else if (kind === 'hatch') { ctx.save(); ctx.beginPath(); ctx.rect(-80, -60, 160, 120); ctx.clip(); for (let i = -4; i < 8; i++) glow(P(() => { ctx.moveTo(-90 + i * 30, 70); ctx.lineTo(-30 + i * 30, -70); }), col, 3, clamp(p * 1.5 - i * 0.04), 160, 0.8); ctx.restore(); }
  });
}
/** a sticky note with a short text. col: 'amber' | 'paper' | 'mist' */
export function sticky(s, x, y, w, rot, sc = 1, col = 'amber', size = 44) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  const bgc = { amber: T.amber, paper: T.paper, mist: T.mist }[col] || T.amber;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = bgc; ctx.beginPath(); ctx.moveTo(-w / 2, -w / 2); ctx.lineTo(w / 2, -w / 2); ctx.lineTo(w / 2, w / 2 - 40); ctx.lineTo(w / 2 - 40, w / 2); ctx.lineTo(-w / 2, w / 2); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.moveTo(w / 2 - 40, w / 2); ctx.lineTo(w / 2, w / 2 - 40); ctx.lineTo(w / 2 - 40, w / 2 - 40); ctx.closePath(); ctx.fill();
  text(s, 0, -4, size, { f: 'cap', col: T.ink }); ctx.restore();
}

// ───────────── 6. motion graphics ─────────────
const at = (pts, p) => { const n = pts.length - 1, f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), i]; };
/** a line chart that draws itself. vals: numbers; o: { min, max, hi: index to mark, hiLabel, col, labels: [x labels], grid } */
export function lineChart(x, y, w, h, vals, p = 1, o = {}) {
  const mn = o.min ?? Math.min(...vals), mx = o.max ?? Math.max(...vals), col = o.col || T.amber;
  const pts = vals.map((v, i) => [x + (i / (vals.length - 1)) * w, y + h - ((v - mn) / (mx - mn || 1)) * h]);
  A(clamp(p * 3), P(() => { ctx.moveTo(x, y - 20); ctx.lineTo(x, y + h); ctx.lineTo(x + w + 20, y + h); }), T.fog, 3, 1400);
  if (o.grid !== false) { ctx.save(); ctx.strokeStyle = `rgba(${RGB.fog},.14)`; ctx.setLineDash([10, 14]); ctx.lineWidth = 2; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + (h * i) / 4); ctx.lineTo(x + w, y + (h * i) / 4); ctx.stroke(); } ctx.restore(); }
  const q = clamp((p - 0.15) / 0.85); if (q > 0) { const [ex, ey, ei] = at(pts, q); const part = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= ei; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineTo(ex, ey); };
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = col; part(); ctx.lineTo(ex, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); ctx.restore(); glow(part, col, 6, 1, 1, 1);
    ctx.save(); ctx.fillStyle = T.fog; ctx.beginPath(); ctx.arc(ex, ey, 11, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ex, ey, 26, 0, TAU); ctx.fill(); ctx.restore();
    if (o.hi != null && q >= o.hi / (vals.length - 1)) { const [hx, hy] = pts[o.hi]; ctx.save(); ctx.strokeStyle = T.brick; ctx.lineWidth = 4; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(hx, hy + 20); ctx.lineTo(hx, y + h); ctx.stroke(); ctx.restore(); if (o.hiLabel) tag(o.hiLabel, hx, hy - 60, 40, 'red', 1); } }
  if (o.labels) o.labels.forEach((l, i) => text(l, x + (i / (o.labels.length - 1)) * w, y + h + 44, 30, { f: 'note', col: T.mist }));
}
/** a donut: fraction frac (0..1) of a ring, big number in the middle */
export function donut(x, y, r, frac, p = 1, col = T.amber, label = '') {
  A(clamp(p * 3), P(() => ctx.arc(x, y, r, 0, TAU)), `rgba(${RGB.mist},.35)`, 3, r * 7);
  const q = eo(clamp(p)) * frac; if (q > 0) glow(P(() => ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + q * TAU)), col, 14, 1, 1);
  text(`${Math.round(q * 100)}%`, x, y - 6, r * 0.62, { f: 'num', col, glow: true }); if (label) tag(label, x, y + r + 70, 38, 'dark', clamp(p * 2));
}
/** a 100% bar split in parts [{ v, label, col }]: the share of each */
export function shareBar(x, y, w, h, parts, p = 1) {
  const tot = parts.reduce((a, b) => a + b.v, 0); let cx = x - w / 2; const q = eo(clamp(p));
  parts.forEach((pt, i) => { const ww = (pt.v / tot) * w * q; ctx.save(); ctx.fillStyle = pt.col || [T.amber, T.mist, T.slate][i % 3]; ctx.globalAlpha = i === 0 ? 0.9 : 0.5; ctx.beginPath(); ctx.roundRect(cx, y - h / 2, Math.max(0, ww - 6), h, 14); ctx.fill(); ctx.restore(); if (ww > 90) text(`${Math.round((pt.v / tot) * 100)}%`, cx + ww / 2 - 3, y, h * 0.46, { f: 'num', col: i === 0 ? T.ink : T.fog }); if (pt.label && q > 0.8) tag(pt.label, cx + ww / 2, y + h * 0.95, 34, 'dark', 1); cx += ww; });
}
/** a network of n nodes (seeded layout); edges draw on, a pulse travels; o.hub = index of the highlighted node, o.labels */
export function network(cx, cy, R, n, p = 1, t = 0, o = {}) {
  const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5 + Math.sin(i * 12.9) * 0.25, rr_ = R * (0.45 + 0.55 * Math.abs(Math.sin(i * 7.3 + 1))); pts.push([cx + Math.cos(a) * rr_, cy + Math.sin(a) * rr_ * 0.9]); } if (o.hub != null) pts[o.hub] = [cx, cy];
  const E = []; for (let i = 0; i < n; i++) { E.push([i, (i + 1) % n]); if (i % 3 === 0) E.push([i, (i + 3) % n]); if (o.hub != null && i !== o.hub && i % 2 === 0) E.push([o.hub, i]); }
  E.forEach(([a, b], k) => { const q = clamp(p * 2.2 - k * 0.07); if (q > 0) glow(P(() => { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); }), `rgba(${RGB.mist},.7)`, 2.5, q, 600); });
  const pk = Math.floor(t * 1.5) % E.length, pq = (t * 1.5) % 1; if (p > 0.8) { const [a, b] = E[pk]; ctx.save(); ctx.fillStyle = T.amber; ctx.beginPath(); ctx.arc(lerp(pts[a][0], pts[b][0], pq), lerp(pts[a][1], pts[b][1], pq), 9, 0, TAU); ctx.fill(); ctx.restore(); }
  pts.forEach(([x, y], i) => { const k = pop(p, 0.1 + i * 0.05, 0.3), hub = i === o.hub; if (k > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = `rgba(${RGB.glass},.9)`; ctx.beginPath(); ctx.arc(0, 0, hub ? 34 : 20, 0, TAU); ctx.fill(); ctx.restore(); glow(P(() => ctx.arc(x, y, (hub ? 34 : 20) * k, 0, TAU)), hub ? T.amber : T.fog, hub ? 5 : 3, 1, 1); if (o.labels && o.labels[i]) tag(o.labels[i], x, y + (hub ? 78 : 56), 32, 'dark', k); } });
}
/** a horizontal timeline. events: [{ at: 0..1, label, year, hot }] alternating above and below */
export function timeline(x, y, w, events, p = 1) {
  A(clamp(p * 1.6), P(() => { ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); }), T.fog, 4, w * 1.1);
  events.forEach((e, i) => { const ex = x - w / 2 + e.at * w, k = pop(p, 0.2 + i * 0.16, 0.35), up = i % 2 === 0, dy = up ? -150 : 150; if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; glow(P(() => { ctx.moveTo(ex, y); ctx.lineTo(ex, y + dy * 0.55); }), e.hot ? T.brick : T.mist, 3, 1, 1); ctx.fillStyle = e.hot ? T.brick : T.amber; ctx.beginPath(); ctx.arc(ex, y, 15 * k, 0, TAU); ctx.fill(); ctx.restore(); if (e.year) tag(String(e.year), ex, y + dy * 0.55 + (up ? -44 : 44), 40, e.hot ? 'red' : 'amber', k); if (e.label) text(e.label, ex, y + dy * 1.28, 34, { f: 'body', col: T.fog, sc: k }); });
}
/** a ledger / table: rows [{ a, b }] (two columns), a header optional. Lines draw, rows fade in one by one */
export function ledger(x, y, w, rows, p = 1, o = {}) {
  const rh = o.rh || 96; if (o.head) { text(o.head[0], x + w / 4, y - rh * 0.9, 38, { f: 'cap', col: T.mist }); text(o.head[1], x - w / 4, y - rh * 0.9, 38, { f: 'cap', col: T.mist }); }
  A(clamp(p * 4), P(() => { ctx.moveTo(x - w / 2, y - rh / 2); ctx.lineTo(x + w / 2, y - rh / 2); ctx.moveTo(x, y - rh / 2 - 30); ctx.lineTo(x, y + rows.length * rh - rh / 2); }), T.fog, 3, w * 1.4);
  rows.forEach((r, i) => { const yy = y + i * rh + rh / 2 - rh / 2 + 0, k = fade(p, 0.25 + i * 0.14, 0.3); if (k <= 0) return; A(k, P(() => { ctx.moveTo(x - w / 2, yy + rh / 2); ctx.lineTo(x + w / 2, yy + rh / 2); }), `rgba(${RGB.mist},.45)`, 2, w * 1.1); ctx.save(); ctx.globalAlpha = k; text(String(r.a), x + w / 4, yy, 44, { f: isRTL(r.a) ? 'body' : 'num', col: T.fog }); text(String(r.b), x - w / 4, yy, 44, { f: isRTL(r.b) ? 'body' : 'num', col: r.hot ? T.amber : T.fog, glow: !!r.hot }); ctx.restore(); });
}
/** a centre with items orbiting on a ring. items: labels; t = time */
export function orbit(cx, cy, r, items, t = 0, p = 1, center = '') {
  A(clamp(p * 2), P(() => ctx.arc(cx, cy, r, 0, TAU)), `rgba(${RGB.mist},.4)`, 2.5, r * 7); A(clamp(p * 2), P(() => ctx.arc(cx, cy, 70, 0, TAU)), T.amber, 5, 500); if (center) text(center, cx, cy, 36, { f: 'cap', col: T.amber, sc: pop(p, 0.2) });
  items.forEach((s, i) => { const a = (i / items.length) * TAU + t * 0.35 - Math.PI / 2, k = pop(p, 0.2 + i * 0.12, 0.35); tag(s, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 38, i === 0 ? 'amber' : 'dark', k); });
}
/** two overlapping circles; the overlap lights up. labels: [left, right, overlap] */
export function venn(cx, cy, r, p = 1, labels = []) {
  const d = r * 0.62 * eo(clamp(p * 1.4)); ctx.save(); ctx.beginPath(); ctx.arc(cx - d, cy, r, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(cx + d, cy, r, 0, TAU); ctx.fillStyle = `rgba(${RGB.amber},.22)`; ctx.fill(); ctx.restore();
  A(clamp(p * 2), P(() => ctx.arc(cx - d, cy, r, 0, TAU)), T.fog, 4.5, r * 7); A(clamp(p * 2), P(() => ctx.arc(cx + d, cy, r, 0, TAU)), T.amber, 4.5, r * 7);
  if (labels[0]) tag(labels[0], cx - d - r * 0.55, cy - r - 60, 40, 'dark', pop(p, 0.5)); if (labels[1]) tag(labels[1], cx + d + r * 0.55, cy - r - 60, 40, 'dark', pop(p, 0.6)); if (labels[2]) tag(labels[2], cx, cy, 42, 'amber', pop(p, 0.8));
}
/** a pyramid with n levels (top to bottom labels) */
export function pyramid(cx, cy, w, h, labels, p = 1) {
  A(clamp(p * 2), P(() => { ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy + h / 2); ctx.lineTo(cx - w / 2, cy + h / 2); ctx.closePath(); }), T.fog, 4.5, w * 3);
  labels.forEach((l, i) => { const k = labels.length, yy = cy - h / 2 + ((i + 1) / k) * h, ww = ((i + 1) / k) * w; if (i < k - 1) A(fade(p, 0.2 + i * 0.1, 0.4), P(() => { ctx.moveTo(cx - ww / 2, yy); ctx.lineTo(cx + ww / 2, yy); }), `rgba(${RGB.fog},.6)`, 3, w); text(l, cx, yy - h / (2 * k) + (i === 0 ? 34 : 0), i === 0 ? 34 : 40, { f: 'cap', col: i === 0 ? T.amber : T.fog, sc: pop(p, 0.3 + i * 0.12, 0.3) }); });
}
/** an arrow from a to b with particles flowing along it (flow of money / people / ideas) */
export function flow(a, b, p = 1, t = 0, col = T.amber, n = 6) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 90; const pt = (u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
  glow(P(() => { ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); }), `rgba(${RGB.mist},.55)`, 3, p, 1500); if (p < 0.9) return;
  ctx.save(); ctx.fillStyle = col; for (let i = 0; i < n; i++) { const u = (t * 0.45 + i / n) % 1, [x, y] = pt(u); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); } ctx.restore();
  const [hx, hy] = pt(0.96), [gx, gy] = pt(0.9), an = Math.atan2(hy - gy, hx - gx); glow(P(() => { ctx.moveTo(b[0] - Math.cos(an - 0.5) * 34, b[1] - Math.sin(an - 0.5) * 34); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] - Math.cos(an + 0.5) * 34, b[1] - Math.sin(an + 0.5) * 34); }), col, 5, 1, 1);
}
/** kinetic type: the words of a short phrase enter one after the other. o: { mode: 'rise' (masked slide-up) | 'scale' | 'type' (letters), stack: one word per row, hi: index of the amber word, gap, f }
 *  Without stack the words sit side by side on one line (right-to-left for Persian), centred on x. */
export function kinetic(words, x, y, size, lt, o = {}) {
  const mode = o.mode || 'rise', gap = o.gap || 0.16, hi = o.hi ?? -1, lh = size * 1.3, n = words.length, rtl = words.some((w) => isRTL(w)), f = o.f || 'cap';
  ctx.save(); ctx.font = font(f, size); const ws = words.map((w) => ctx.measureText(w).width), sp = size * 0.32, tot = ws.reduce((a, b) => a + b, 0) + sp * (n - 1); ctx.restore();
  let run = rtl ? x + tot / 2 : x - tot / 2;
  words.forEach((wd, i) => {
    const q = clamp((lt - i * gap) / 0.45), e = eo(q), yy = y + (o.stack ? (i - (n - 1) / 2) * lh : 0); let xx = x;
    if (!o.stack) { xx = rtl ? run - ws[i] / 2 : run + ws[i] / 2; run += (rtl ? -1 : 1) * (ws[i] + sp); }
    if (q <= 0) return; const col = i === hi ? T.amber : T.fog, gl = i === hi;
    ctx.save();
    if (mode === 'rise') { ctx.beginPath(); ctx.rect(xx - ws[i] / 2 - 30, yy - lh / 2, ws[i] + 60, lh); ctx.clip(); text(wd, xx, yy + (1 - e) * lh * 0.9, size, { f, col, glow: gl }); }
    else if (mode === 'scale') text(wd, xx, yy, size, { f, col, sc: eob(q), glow: gl });
    else text(wd.slice(0, Math.max(1, Math.floor(wd.length * q))), xx, yy, size, { f, col });
    ctx.restore();
  });
}
/** an odometer number: every digit rolls up to its value. v = final value, p = 0..1 */
export function roll(v, x, y, size, p = 1, col = T.amber) {
  const s = Math.round(v).toLocaleString('en-US'), wd = size * 0.5, lh = size * 0.95; let cx = x - (s.length * wd) / 2 + wd / 2;
  for (const ch of s) {
    if (/\d/.test(ch)) {
      const d = +ch, q = eo(clamp(p * 1.25 - (s.length - 1 - s.indexOf(ch)) * 0.0)), prog = q * (10 + d), k = Math.floor(prog), fr = prog - k;
      ctx.save(); ctx.beginPath(); ctx.rect(cx - wd / 2 - 6, y - lh * 0.55, wd + 12, lh * 1.1); ctx.clip();
      text(String(k % 10), cx, y - fr * lh, size, { f: 'num', col, glow: true }); text(String((k + 1) % 10), cx, y + (1 - fr) * lh, size, { f: 'num', col, glow: true }); ctx.restore();
    } else { cx -= wd * 0.2; text(ch, cx, y + size * 0.18, size, { f: 'num', col }); cx -= wd * 0.2; }
    cx += wd;
  }
}

// ───────────── 7. layouts ─────────────
/** anchor points (x, y) for n items inside the 16:9 content zone (y 110..850). Right-to-left reading: item 0 is on the RIGHT.
 *  kinds: row · split (2 columns, text right) · triad · diagonal · grid (2 columns) · stairs · ring · hero (one big centre item, rest around) ·
 *  dots (ANY n, e.g. 58 or 120: square cells that fill a w x h box, options w, h, byColumn; the result has .cell, .cols, .rows) */
export function layout(kind, n = 3, o = {}) {
  const cx = o.cx ?? Z.cx, cy = o.cy ?? Z.cy, sx = o.sx ?? 520, sy = o.sy ?? 200, out = [];
  if (kind === 'dots') {   // many small items (people, trials, cues): the biggest square cells that fit n items in a w x h box; item 0 top-right, reading right to left. out.cell = the pitch to draw with
    const w = o.w ?? 1500, h = o.h ?? 600; let best = { cell: 0, cols: 1 };
    for (let cols = 1; cols <= n; cols++) { const cell = Math.min(w / cols, h / Math.ceil(n / cols)); if (cell > best.cell) best = { cell, cols }; }
    const rows = Math.ceil(n / best.cols), x0 = cx + (best.cols * best.cell) / 2 - best.cell / 2, y0 = cy - (rows * best.cell) / 2 + best.cell / 2;
    for (let i = 0; i < n; i++) out.push(o.byColumn ? [x0 - Math.floor(i / rows) * best.cell, y0 + (i % rows) * best.cell] : [x0 - (i % best.cols) * best.cell, y0 + Math.floor(i / best.cols) * best.cell]);
    out.cell = best.cell; out.cols = best.cols; out.rows = rows; return out;
  }
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    if (kind === 'row') out.push([cx + sx - u * 2 * sx, cy]);
    else if (kind === 'split') out.push([i % 2 ? cx - sx * 0.55 : cx + sx * 0.55, cy + Math.floor(i / 2) * sy - ((Math.ceil(n / 2) - 1) * sy) / 2]);
    else if (kind === 'triad') out.push([[cx, cy - sy * 0.9], [cx + sx * 0.7, cy + sy * 0.7], [cx - sx * 0.7, cy + sy * 0.7]][i % 3]);
    else if (kind === 'diagonal') out.push([cx + sx - u * 2 * sx, cy - sy + u * 2 * sy]);
    else if (kind === 'grid') out.push([cx + (i % 2 ? -1 : 1) * sx * 0.55, cy + (Math.floor(i / 2) - (Math.ceil(n / 2) - 1) / 2) * sy]);
    else if (kind === 'stairs') out.push([cx + sx - u * 2 * sx, cy + sy - u * 2 * sy]);
    else if (kind === 'ring') out.push([cx + Math.cos(-(i / n) * TAU - Math.PI / 2) * sx * 0.6, cy + Math.sin(-(i / n) * TAU - Math.PI / 2) * sy * 1.2]);
    else if (kind === 'hero') out.push(i === 0 ? [cx, cy] : [cx + (i % 2 ? 1 : -1) * sx, cy + (Math.floor((i - 1) / 2) - 0.5) * sy * 1.6]);
  }
  return out;
}
export const LAYOUTS_ = ['row', 'split', 'triad', 'diagonal', 'grid', 'stairs', 'ring', 'hero'];
