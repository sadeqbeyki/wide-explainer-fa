// ink.js - the hand-drawn ink kit: brush lines that draw themselves, watercolour blots, faceless line people and the objects
// of a channel about philosophy, psychology, sociology and politics. Made for the style paper-ink; it follows any style's tokens.
//   ink.<name>(x, y, s, p = 1, t = 0, o = {})   p = draw-on 0..1, t = time (idle motion), pure functions of both
//   objects: origin = the middle of the BASE (they stand on the ground line), about 200-300 units at s = 1
//   sky things and symbols (SKY_ITEMS): origin = centre
//   person(x, y, s, p, o)   origin = feet, about 210 units tall;  people(x, y, s, p, t, specs) = a group
// Original drawings in code. See references/ink.md.
import { ctx, clamp, lerp, eo, TAU, W } from './lib.js';
import { T, lc, isLight, blot } from './world.js';
import { THEME } from '../theme.js';

const INK = () => lc(T.fog), SOFT = () => lc(T.mist), RED = () => lc(T.amber), BLUE = () => lc(T.aqua), GREEN = () => lc(T.ok);
/** the colour of the page itself (to hide what is behind an object) */
export const PAGE = () => (isLight() ? (THEME.light.night || T.cream) : T.night);
const h = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };

// ───────────── the brush ─────────────
/** smooth a list of [x, y] (Catmull-Rom). sharp = straight segments */
export function sample(pts, sharp, closed) {
  const P = closed ? [...pts, pts[0], pts[1]] : pts, out = [], n = P.length - 1;
  for (let i = 0; i < n; i++) {
    const a = P[i - 1] || (closed ? pts[pts.length - 1] : P[i]), b = P[i], c = P[i + 1], d = P[i + 2] || c;
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(2, Math.ceil(len / 9));
    for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u;
      out.push(sharp ? [lerp(b[0], c[0], u), lerp(b[1], c[1], u)] : [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u3))); }
  }
  out.push(P[n]); return out;
}
/** a brush line through points: tapered ends, a slightly living width. p = how much is drawn. o: { col, sharp, closed, taper (0 = none), a } */
export function brush(pts, w = 4, p = 1, o = {}) {
  if (p <= 0 || pts.length < 2) return;
  const q = sample(pts, o.sharp, o.closed), n = q.length - 1, end = clamp(p) * n, taper = o.taper ?? 0.55;
  ctx.save(); ctx.strokeStyle = o.col || INK(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.a !== undefined) ctx.globalAlpha *= o.a;
  const CH = 3;   // points per width step
  for (let i = 0; i < end; i += CH) {
    const j = Math.min(i + CH, Math.floor(end)), m = (i + j) / 2 / n, edge = o.closed ? 1 : clamp(Math.min(m, 1 - m) * 7);
    ctx.lineWidth = w * (1 - taper + taper * edge) * (0.9 + 0.2 * h(Math.floor(i / CH) + n));
    ctx.beginPath(); ctx.moveTo(q[i][0], q[i][1]); for (let k = i + 1; k <= j; k++) ctx.lineTo(q[k][0], q[k][1]);
    if (j === Math.floor(end) && j < n) { const f = end - j; ctx.lineTo(lerp(q[j][0], q[j + 1][0], f), lerp(q[j][1], q[j + 1][1], f)); }
    ctx.stroke();
  }
  ctx.restore();
}
/** fill a polygon (fades in as the line is drawn) */
export function fill(pts, col, p = 1, o = {}) {
  const a = clamp((p - 0.45) / 0.45) * (o.a ?? 1); if (a <= 0) return;
  const q = o.sharp === false ? sample(pts, false, true) : pts;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); q.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); ctx.fill(); ctx.restore();
}
export const oval = (x, y, rx, ry = rx, a0 = -1.9, turn = 1.05, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * TAU * turn, k = 1 + 0.018 * Math.sin(i * 1.9 + x); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
export const box = (x, y, w, hh) => [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]];
const dot = (x, y, r, col = INK(), p = 1) => { if (p <= 0.4) return; ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r * clamp((p - 0.4) * 2.5), 0, TAU); ctx.fill(); ctx.restore(); };
// outline + page fill: the object hides what is behind it
const solid = (pts, w, p, o = {}) => { fill(pts, o.fill || PAGE(), p, { sharp: o.sharp }); brush([...pts, pts[0]], w, p, { sharp: true, taper: 0, ...o }); };
const round = (x, y, rx, ry, w, p, o = {}) => { fill(oval(x, y, rx, ry, 0, 1), o.fill || PAGE(), p); brush(oval(x, y, rx, ry), w, p, { col: o.col, taper: 0.3 }); };
const hatch = (x, y, w, hh, p, n = 6, col = SOFT()) => { for (let i = 0; i < n; i++) brush([[x + (i / n) * w, y + hh], [x + (i / n) * w + hh * 0.45, y]], 1.6, clamp(p * 1.6 - 0.4 - i * 0.03), { col, sharp: true }); };
const L = (p, a, b) => clamp((p - a) / (b - a));   // a part of the draw-on

// ───────────── people (faceless line people) ─────────────
export const POSES = ['stand', 'walk', 'sit', 'think', 'point', 'raise', 'read', 'speak', 'push', 'bow', 'hug', 'arms-open'];
export const HAIRS = ['short', 'long', 'bun', 'bald', 'hat', 'scarf', 'curly'];
export const HOLDS = ['book', 'umbrella', 'bag', 'flag', 'lantern', 'newspaper', 'phone', 'balloon'];
export const COATS = ['amber', 'aqua', 'ok', 'rose', 'fog', 'mist', 'paper', 'none'];
/** o: { pose, hair, hold, coat (token name, 'none' = only line), flip, t, ph, silhouette (small solid figure for far away) } */
export function person(x, y, s, p = 1, o = {}) {
  if (p <= 0) return;
  const pose = o.pose || 'stand', t = o.t || 0, ph = o.ph || 0, hair = o.hair || 'short', sit = pose === 'sit' || pose === 'read' && o.sit;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const sway = Math.sin(t * 1.6 + ph) * 1.6, W3 = 3.6;
  if (o.silhouette) {   // tiny and alone in a big space
    const col = o.coat === 'amber' ? RED() : INK();
    fill([[-4, -150], [14, -150], [30, -62], [-18, -60]], col, p); brush([[-6, -66], [-12, 0]], 9, p, { col, sharp: true, taper: 0 }); brush([[14, -66], [22, 0]], 9, p, { col, sharp: true, taper: 0 }); dot(6 + sway, -174, 21, col, p); ctx.restore(); return;
  }
  const bow = pose === 'bow', lean = pose === 'push' ? 34 : bow ? 22 : pose === 'walk' ? 8 : 0, drop = sit ? 46 : 0;
  const hx = lean + (bow ? 16 : 0) + sway * 0.5, hy = -178 + drop + (bow ? 26 : 0), sx = lean * 0.8, sy = -142 + drop + (bow ? 10 : 0), hip = -64 + drop;
  brush([[-60, 3], [64, 3]], 2.2, L(p, 0.6, 1), { col: SOFT(), a: 0.6 });
  // legs
  if (sit) { brush([[-10, hip], [48, hip + 4], [52, 0], [68, 0]], W3, L(p, 0, 0.5), { sharp: true, taper: 0.2 }); brush([[6, hip + 6], [34, hip + 12], [28, 0], [44, 0]], W3, L(p, 0.05, 0.55), { sharp: true, taper: 0.2 }); solid([[-34, hip + 8], [40, hip + 8], [40, hip + 18], [-34, hip + 18]], 2.8, p); }
  else {
    const st = pose === 'walk' ? 30 + Math.sin(t * 5 + ph) * 8 : pose === 'push' ? 40 : 13;
    brush([[-8, hip], [-st, 0], [-st + 15, 0]], W3, L(p, 0, 0.45), { sharp: true, taper: 0.15 });
    brush([[10, hip], [pose === 'push' ? 20 : st, 0], [(pose === 'push' ? 20 : st) + 15, 0]], W3, L(p, 0.05, 0.5), { sharp: true, taper: 0.15 });
  }
  // coat
  const coat = [[sx - 17, sy], [sx + 17, sy], [34 + (pose === 'walk' ? 5 : 0), hip + 8], [-30, hip + 8]];
  const tone = o.coat || 'fog';
  fill(coat, PAGE(), p); if (tone !== 'none') fill(coat, lc(T[tone] || T.fog), p, { a: tone === 'fog' ? 0.92 : 0.82 });
  brush([...coat, coat[0]], W3 * 0.85, L(p, 0.2, 0.7), { sharp: true, taper: 0 });
  // arms: [elbow, hand]
  const A = {
    stand: [[[-30, -106], [-28, -74]], [[30, -106], [30, -74]]], walk: [[[-30, -108], [-40, -80]], [[30, -108], [44, -84]]],
    sit: [[[-18, -100], [14, -84]], [[30, -104], [40, -84]]], think: [[[-14, -96], [20, -98]], [[36, -102], [14, -152]]],
    point: [[[-30, -106], [-28, -74]], [[46, -128], [78, -136]]], raise: [[[-30, -106], [-28, -74]], [[36, -156], [44, -198]]],
    read: [[[-26, -100], [8, -104]], [[32, -100], [22, -112]]], speak: [[[-36, -112], [-54, -134]], [[36, -112], [56, -136]]],
    push: [[[18, -112], [62, -126]], [[34, -100], [66, -108]]], bow: [[[-6, -100], [2, -64]], [[34, -96], [40, -60]]],
    hug: [[[-8, -94], [36, -102]], [[38, -108], [44, -124]]], 'arms-open': [[[-44, -124], [-72, -146]], [[44, -124], [72, -146]]],
  }[pose] || [];
  let hand = [30, -74];
  A.forEach(([e, k], i) => { const sh = [sx + (i ? 15 : -15), sy + 6]; const E = [e[0], e[1] + (sit ? 30 : 0)], K = [k[0] + (pose === 'speak' && i ? Math.sin(t * 3 + ph) * 6 : 0), k[1] + (sit ? 30 : 0)]; brush([sh, E, K], W3 * 0.9, L(p, 0.35, 0.8), { sharp: false, taper: 0.2 }); if (i) hand = K; });
  // head and hair
  round(hx + 2, hy, 19, 21, W3 * 0.85, L(p, 0.3, 0.75));
  const cap = (pts) => { fill(pts, INK(), p, { sharp: false }); };
  if (hair === 'short') cap([[hx - 19, hy - 3], [hx - 12, hy - 22], [hx + 8, hy - 25], [hx + 23, hy - 8], [hx + 4, hy - 12]]);
  if (hair === 'long') cap([[hx - 8, hy - 24], [hx + 16, hy - 20], [hx + 4, hy - 8], [hx - 9, hy + 6], [hx - 16, hy + 34], [hx - 32, hy + 30], [hx - 24, hy - 8]]);
  if (hair === 'bun') { cap([[hx - 19, hy - 2], [hx - 10, hy - 23], [hx + 14, hy - 21], [hx + 22, hy - 8], [hx - 4, hy - 9]]); dot(hx - 18, hy - 20, 11, INK(), p); }
  if (hair === 'curly') for (let i = 0; i < 7; i++) dot(hx - 17 + i * 6.4, hy - 16 - Math.sin((i / 6) * Math.PI) * 10, 8.5, INK(), p);
  if (hair === 'hat') { cap([[hx - 16, hy - 16], [hx - 10, hy - 38], [hx + 16, hy - 38], [hx + 20, hy - 16]]); brush([[hx - 30, hy - 14], [hx + 36, hy - 16]], 4, p, {}); }
  if (hair === 'scarf') { fill([[hx - 22, hy + 6], [hx - 18, hy - 20], [hx + 4, hy - 27], [hx + 22, hy - 12], [hx + 6, hy - 13], [hx - 6, hy + 2], [hx - 4, hy + 30], [hx - 24, hy + 34]], RED(), p, { sharp: false }); }
  // what is held
  const [ax, ay] = hand, q = L(p, 0.55, 1);
  if (o.hold === 'book') { solid([[ax - 26, ay - 20], [ax, ay - 14], [ax + 20, ay - 24], [ax + 20, ay + 6], [ax, ay + 14], [ax - 26, ay + 8]], 2.8, q, { fill: RED() }); brush([[ax, ay - 14], [ax, ay + 14]], 2.4, q); }
  if (o.hold === 'umbrella') { brush([[ax, ay], [ax - 4, ay - 158]], 3, q); const u = [[ax - 76, ay - 154], [ax - 48, ay - 194], [ax - 4, ay - 210], [ax + 40, ay - 194], [ax + 68, ay - 154], [ax + 32, ay - 164], [ax - 4, ay - 154], [ax - 40, ay - 164]]; fill(u, RED(), q, { a: 0.9 }); brush([...u, u[0]], 3, q, { sharp: true }); }
  if (o.hold === 'bag') solid(box(ax - 17, ay + 4, 34, 30), 3, q, { fill: lc(T.rose) });
  if (o.hold === 'flag') { brush([[ax, ay + 30], [ax, ay - 118]], 3.4, q); const w1 = Math.sin(t * 3 + ph) * 6; solid([[ax, ay - 118], [ax + 34, ay - 112 + w1], [ax + 70, ay - 118], [ax + 68, ay - 78], [ax + 34, ay - 72 + w1], [ax, ay - 78]], 3, q, { fill: RED() }); }
  if (o.hold === 'lantern') { blot(ax, ay + 26, 62, T.amber, 0.3 * q, 3); brush([[ax, ay], [ax, ay + 10]], 2.4, q); solid(box(ax - 11, ay + 10, 22, 30), 3, q, { fill: lc(T.rose) }); }
  if (o.hold === 'newspaper') { solid(box(ax - 34, ay - 34, 54, 42), 2.8, q); for (let i = 0; i < 3; i++) brush([[ax - 28, ay - 24 + i * 11], [ax + 14, ay - 24 + i * 11]], 1.8, q, { col: SOFT() }); }
  if (o.hold === 'phone') { solid(box(ax - 7, ay - 18, 15, 26), 2.8, q, { fill: INK() }); blot(ax + 4, ay - 8, 36, T.aqua, 0.28 * q, 5); }
  if (o.hold === 'balloon') { const bx = ax + 22 + Math.sin(t * 1.3 + ph) * 8; brush([[ax, ay], [ax + 26, ay - 60], [bx, ay - 118]], 1.8, q); fill(oval(bx, ay - 146, 24, 29, 0, 1), RED(), q); }
  ctx.restore();
}
/** a group. specs: [{ dx, dy, sc, ...person options }] ; they appear one after another */
export function people(x, y, s, p, t, specs) {
  specs.map((o, i) => [o, i]).sort((a, b) => (a[0].dy || 0) - (b[0].dy || 0) || a[1] - b[1]).forEach(([o, i]) => { const pi = clamp(p * (specs.length * 0.45 + 1) - i * 0.45); person(x + (o.dx || 0) * s, y + (o.dy || 0) * s, s * (o.sc || 1), pi, { hair: HAIRS[i % 7], coat: COATS[i % 7], ...o, t, ph: o.ph ?? i * 1.9 }); });
}

// ───────────── objects ─────────────
const O = {};
const at = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
const def = (name, fn) => { O[name] = (x, y, s = 1, p = 1, t = 0, o = {}) => { if (p > 0) at(x, y, s, () => fn(p, t, o)); }; };

// ── nature and mood ──
def('sun', (p, t, o) => { blot(0, 0, (o.r || 62) * 1.7, T.amber, 0.16 * p, 2); fill(oval(0, 0, o.r || 62, o.r || 62, 0, 1), RED(), p * 1.5, { a: 0.92 }); brush(oval(0, 0, o.r || 62), 3, p, { col: RED() }); });
def('moon', (p) => { const m = [[10, -52], [-22, -40], [-38, -6], [-26, 30], [6, 48], [40, 38], [10, 30], [-6, 6], [-6, -24]]; fill(m, lc(T.amber), p, { sharp: false, a: 0.85 }); brush([...m, m[0]], 3, p, { closed: false }); });
def('mountain', (p) => { fill([[-330, 0], [-110, -220], [0, -130], [110, -270], [340, 0]], PAGE(), p); brush([[-360, 2], [-230, -96], [-110, -222], [-40, -150], [2, -128], [110, -272], [176, -170], [230, -132], [360, 4]], 5, p, { sharp: true }); brush([[-110, -222], [-128, -150], [-100, -120]], 2.4, L(p, 0.6, 1)); brush([[110, -272], [96, -196], [134, -150], [118, -110]], 2.4, L(p, 0.6, 1)); hatch(125, -200, 90, 90, p, 7); });
def('hill', (p) => { fill([[-360, 0], [-160, -50], [30, -150], [210, -190], [320, -90], [380, 0]], PAGE(), p, { sharp: false }); brush([[-370, 2], [-160, -50], [30, -150], [210, -192], [320, -90], [390, 2]], 5, p); });
def('pine', (p, t) => { brush([[0, 0], [Math.sin(t * 0.9) * 3, -260]], 4.5, p); for (let i = 0; i < 9; i++) { const y = -240 + i * 23, w = 12 + i * 7; brush([[-w, y + 20], [-w * 0.4, y + 6], [0, y - 4], [w * 0.4, y + 6], [w, y + 20]], 3.2, L(p, 0.2 + i * 0.05, 0.7 + i * 0.033)); } });
const branch = (x, y, a, len, w, d, p, t, out) => { if (d <= 0) return; const sw = Math.sin(t * 1.1 + d + x * 0.05) * 0.012 * (5 - d), x2 = x + Math.cos(a + sw) * len, y2 = y + Math.sin(a + sw) * len; brush([[x, y], [(x + x2) / 2 + (h(d + len) - 0.5) * 16, (y + y2) / 2], [x2, y2]], w, L(p, (4 - d) * 0.16, (4 - d) * 0.16 + 0.4), { taper: 0.25 }); if (d === 1) out.push([x2, y2]); branch(x2, y2, a - 0.5 - h(d * 3 + len) * 0.25, len * 0.74, w * 0.66, d - 1, p, t, out); branch(x2, y2, a + 0.42 + h(d * 7 + len) * 0.3, len * 0.7, w * 0.66, d - 1, p, t, out); };
def('tree', (p, t, o) => { const tips = []; brush([[0, 0], [-6, -44], [2, -90]], 11, L(p, 0, 0.3), { taper: 0.2 }); branch(2, -90, -1.75, 74, 7, 4, p, t, tips); const tone = o.leaves === false ? null : o.leaves || 'amber'; if (tone) tips.forEach(([x, y], i) => { for (let j = 0; j < 3; j++) dot(x + (h(i * 3 + j) - 0.5) * 30, y + (h(i * 5 + j) - 0.5) * 26, 5.5, lc(T[tone]), L(p, 0.6, 1)); }); });
def('bareTree', (p, t) => { const tips = []; brush([[0, 0], [4, -60], [-4, -120]], 9, L(p, 0, 0.3), { taper: 0.2 }); branch(-4, -120, -1.57, 70, 6, 4, p, t, tips); });
def('grass', (p, t, o) => { const n = o.n || 14; for (let i = 0; i < n; i++) { const x = (i - n / 2) * 17 + h(i) * 12, hh = 30 + h(i + 5) * 95, sw = Math.sin(t * 1.5 + i) * 7; brush([[x, 0], [x + sw * 0.3, -hh * 0.6], [x + (h(i + 9) - 0.4) * 30 + sw, -hh]], 2.6, L(p, i / n * 0.5, i / n * 0.5 + 0.5)); if (i % 3 === 0) brush([[x + (h(i + 9) - 0.4) * 30 + sw, -hh], [x + (h(i + 9) - 0.4) * 36 + sw, -hh - 18]], 6, L(p, 0.7, 1)); } });
def('birds', (p, t, o) => { const n = o.n || 5; for (let i = 0; i < n; i++) { const x = i * 62 - n * 31 + h(i) * 30 + Math.sin(t * 0.7 + i) * 6, y = (h(i + 4) - 0.5) * 90, f = Math.sin(t * 5 + i * 2) * 7, k = 0.7 + h(i + 2) * 0.6; brush([[x - 22 * k, y - f], [x - 9 * k, y - 8 * k], [x, y], [x + 9 * k, y - 8 * k], [x + 22 * k, y - f]], 3.4, L(p, i * 0.1, i * 0.1 + 0.5)); } });
def('bird', (p, t) => { const b = [[-30, -20], [-8, -40], [14, -40], [26, -52], [38, -46], [30, -38], [26, -20], [6, -8], [-20, -12], [-52, 0]]; fill(b, INK(), p, { sharp: false }); brush([[-2, -10], [-4, 0]], 2.4, p); brush([[10, -10], [12, 0]], 2.4, p); brush([[38, -46], [48, -44]], 3, p); });
def('water', (p, t) => { for (let i = 0; i < 6; i++) { const y = -6 + i * 17, w = 300 - i * 34, dx = Math.sin(t * 0.8 + i * 1.7) * 14 + (i % 2 ? 40 : -30); brush([[-w + dx, y], [-w / 3 + dx, y - 4], [w / 3 + dx, y + 3], [w + dx, y]], 2.4, L(p, i * 0.08, i * 0.08 + 0.55), { col: i % 3 ? SOFT() : BLUE() }); } });
def('path', (p) => { brush([[-70, 0], [20, -40], [-30, -90], [50, -135], [34, -168]], 3.4, p); brush([[70, 0], [120, -40], [28, -88], [82, -134], [44, -168]], 3.4, L(p, 0.1, 1)); });
def('lamp', (p) => { brush([[0, 0], [0, -250], [8, -282], [40, -288]], 5.5, p); brush([[-26, 0], [28, 0]], 6, p); solid([[26, -290], [58, -290], [68, -264], [18, -264]], 3, p, { fill: INK() }); fill([[22, -262], [64, -262], [126, 0], [-40, 0]], lc(T.amber), p, { a: 0.1 }); });
def('bench', (p) => { for (const y of [-76, -52]) brush([[-90, y], [90, y - 1]], 7, p, { col: RED() }); brush([[-96, -38], [96, -38]], 7, p); for (const x of [-72, 72]) { brush([[x, -38], [x - 6, 0]], 4, p); brush([[x, -38], [x, -84]], 4, p); } });
def('house', (p, t, o) => { solid([[-86, -110], [86, -110], [86, 0], [-86, 0]], 4, L(p, 0, 0.7)); solid([[-104, -106], [0, -188], [104, -106]], 4, L(p, 0.2, 0.9), { fill: o.roof === false ? PAGE() : lc(T.rose) }); solid(box(-52, -66, 34, 66), 3.2, L(p, 0.4, 1)); blot(40, -52, 58, T.amber, 0.22 * p, 4); solid(box(20, -72, 40, 36), 3.2, L(p, 0.4, 1), { fill: lc(T.rose) }); brush([[40, -72], [40, -36]], 2, p); brush([[20, -54], [60, -54]], 2, p); });

// ── philosophy ──
def('cave', (p, t) => { const rock = [[-300, 0], [-280, -130], [-190, -240], [-40, -290], [130, -260], [250, -170], [300, 0]]; fill(rock, lc(T.slate), p, { sharp: false, a: 0.55 }); brush(rock, 5.5, p); const hole = [[-150, 0], [-140, -110], [-70, -180], [40, -185], [130, -110], [150, 0]]; fill(hole, lc(T.paper), p, { sharp: false }); brush(hole, 4, L(p, 0.3, 0.9)); // the shadow on the wall and the fire that casts it
  const f = Math.sin(t * 9) * 3; blot(96, -26, 80, T.amber, 0.3 * p, 6); fill([[78, 0], [86, -34 - f], [96, -18], [104, -46 + f], [118, 0]], RED(), p, { sharp: false }); fill([[-90, -8], [-86, -76], [-66, -96], [-78, -120], [-58, -142], [-36, -122], [-46, -96], [-22, -76], [-18, -8]], INK(), p, { sharp: false, a: 0.3 }); });
def('scales', (p, t, o) => { const tilt = (o.tilt ?? 0.12) * (1 + Math.sin(t * 1.4) * 0.25) * L(p, 0.6, 1); brush([[0, -6], [0, -236]], 6, p); brush([[-60, 0], [60, 0]], 8, p); dot(0, -238, 11, RED(), p); const ax = Math.cos(tilt) * 140, ay = Math.sin(tilt) * 140; brush([[-ax, -236 - ay], [ax, -236 + ay]], 5, L(p, 0.2, 0.7)); [-1, 1].forEach((k) => { const x = k * ax, y = -236 + k * ay; brush([[x - 48, y + 100], [x, y], [x + 48, y + 100]], 2.4, L(p, 0.4, 0.85), { sharp: true }); const pan = [[x - 56, y + 100], [x + 56, y + 100], [x + 26, y + 126], [x - 26, y + 126]]; solid(pan, 4, L(p, 0.6, 1), { fill: k > 0 ? lc(T.rose) : PAGE() }); }); });
def('labyrinth', (p) => { for (let i = 0; i < 6; i++) { const r = 160 - i * 26, gap = [0.3, 2.6, 4.4, 1.4, 5.3, 3.4][i]; brush(Array.from({ length: 27 }, (_, k) => { const a = gap + 0.55 + (k / 26) * (TAU - 0.75); return [Math.cos(a) * r, -170 + Math.sin(a) * r]; }), 4.5, L(p, i * 0.1, i * 0.1 + 0.45), { taper: 0.1 }); } dot(0, -170, 13, RED(), p); });
def('mirror', (p, t, o) => { fill(oval(0, -178, 82, 134, 0, 1), BLUE(), p, { a: 0.16 }); brush(oval(0, -178, 82, 134), 6, p, { taper: 0.1 }); brush(oval(0, -178, 95, 148), 2.4, L(p, 0.2, 1)); brush([[-40, -246], [-58, -200]], 3, L(p, 0.6, 1), { col: SOFT() }); brush([[-20, -262], [-30, -240]], 3, L(p, 0.6, 1), { col: SOFT() }); brush([[-52, -46], [-70, 0]], 5, p); brush([[52, -46], [70, 0]], 5, p); if (o.reflect !== false) { fill(oval(4, -214, 22, 25, 0, 1), INK(), p, { a: 0.28 }); fill([[-32, -84], [-20, -168], [30, -168], [44, -84]], INK(), p, { a: 0.28 }); } });
def('ladder', (p) => { brush([[-64, 0], [-30, -370]], 5, p); brush([[64, 0], [30, -370]], 5, p); for (let i = 1; i < 10; i++) { const k = i / 10, w = lerp(64, 30, k); brush([[-w - 2, -370 * k], [w + 2, -370 * k - 2]], 4, L(p, k * 0.7, k * 0.7 + 0.25), { col: i === 9 ? RED() : INK() }); } });
def('hourglass', (p, t) => { const k = (t * 0.07) % 1; brush([[-78, 0], [78, 0]], 8, p); brush([[-78, -250], [78, -250]], 8, p); brush([[-62, -246], [-56, -190], [-8, -128], [-56, -66], [-62, -4]], 4, p); brush([[62, -246], [56, -190], [8, -128], [56, -66], [62, -4]], 4, p); fill([[-40 * (1 - k) - 6, -138 - 56 * (1 - k)], [40 * (1 - k) + 6, -138 - 56 * (1 - k)], [4, -132], [-4, -132]], RED(), p); fill([[-58, -6], [0, -14 - 62 * k], [58, -6]], RED(), p); brush([[0, -128], [0, -14 - 62 * k]], 2.6, L(p, 0.8, 1), { col: RED() }); });
def('signpost', (p, t, o) => { brush([[0, 0], [0, -280]], 7, p); brush([[-40, 0], [44, 0]], 3, p); const [a, b] = o.labels || ['', '']; [[-1, -252, a], [1, -188, b]].forEach(([k, y, s], i) => { const q = L(p, 0.3 + i * 0.2, 0.8 + i * 0.2); solid([[-k * 14, y - 26], [k * 150, y - 26], [k * 184, y], [k * 150, y + 26], [-k * 14, y + 26]], 4, q); if (s && q > 0.7) { ctx.fillStyle = INK(); ctx.font = THEME.FONT.cap.replace('{s}', 30); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillText(s, k * 72, y + 3); } }); });
def('boulder', (p) => { const r = [[-86, -46], [-66, -122], [-8, -158], [62, -140], [94, -76], [74, -16], [2, 0], [-62, -10]]; fill(r, lc(T.slate), p, { a: 0.8 }); brush([...r, r[0]], 5, p, { sharp: true, taper: 0 }); brush([[-66, -122], [-18, -98], [-8, -158]], 2.4, L(p, 0.5, 1), { sharp: true }); brush([[-18, -98], [34, -66], [94, -76]], 2.4, L(p, 0.6, 1), { sharp: true }); hatch(10, -52, 56, 42, p, 6); });
def('statue', (p) => { solid(box(-66, -96, 132, 96), 4, L(p, 0, 0.5)); solid(box(-82, -110, 164, 16), 4, L(p, 0.1, 0.6)); const b = [[-52, -112], [-46, -168], [-22, -196], [20, -194], [40, -160], [30, -140], [52, -112]]; fill(b, lc(T.paper), p); brush(b, 4.5, L(p, 0.2, 0.9)); round(12, -226, 33, 36, 4.5, L(p, 0.3, 0.9), { fill: lc(T.paper) }); brush([[-30, -124], [2, -150], [20, -194]], 4, L(p, 0.6, 1)); hatch(-58, -84, 46, 70, p, 5); });
def('door', (p, t, o) => { const k = o.open ?? L(p, 0.6, 1); solid(box(-72, -270, 144, 270), 5, p, { fill: lc(T.rose) }); blot(0, -130, 190, T.amber, 0.22 * k, 7); fill(box(-68, -266, 136, 264), lc(T.cream), p, { a: k }); const w = 136 * (1 - 0.62 * k); solid([[-68, -266], [-68 + w, -266 + 26 * k], [-68 + w, -2 - 20 * k], [-68, -2]], 4, p); dot(-68 + w - 14, -134, 6, INK(), p); });
def('enso', (p, t, o) => { const R = o.r || 250; brush(Array.from({ length: 41 }, (_, i) => { const a = 1.75 + (i / 40) * TAU * 0.93; return [Math.cos(a) * R, Math.sin(a) * R]; }), o.w || 7, p, { taper: 0.75 }); });

// ── psychology ──
def('head', (p, t, o) => { const hd = [[-52, 0], [-56, -62], [-96, -112], [-108, -186], [-76, -256], [-6, -284], [68, -266], [102, -214], [100, -176], [124, -132], [100, -122], [102, -96], [90, -82], [94, -62], [70, -42], [34, -44], [32, 0]]; fill(hd, PAGE(), p, { sharp: false }); brush(hd, 4.5, p); const in_ = o.inside || 'spiral', q = L(p, 0.6, 1), cx = -10, cy = -180;
  if (in_ === 'spiral') brush(Array.from({ length: 70 }, (_, i) => { const a = i * 0.27 + t * 0.6, r = 4 + i * 0.88; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), 3.4, q, { col: RED() });
  if (in_ === 'tree') { O.bareTree(cx, -124, 0.52, q, t); }
  if (in_ === 'sun') { O.sun(cx, cy, 0.55, q, t); }
  if (in_ === 'door') { O.door(cx, -130, 0.4, q, t); }
  if (in_ === 'birds') { O.birds(cx + 6, cy, 0.5, q, t, { n: 4 }); }
  if (in_ === 'knot') { O.knot(cx, cy + 56, 0.42, q, t); } });
def('iceberg', (p, t) => { const bob = Math.sin(t * 1.1) * 3; const top = [[-86, -150 + bob], [-38, -214 + bob], [-8, -186 + bob], [30, -258 + bob], [96, -150 + bob]]; const deep = [[-86, -150 + bob], [96, -150 + bob], [170, -70], [132, 40], [40, 100], [-70, 76], [-158, -10], [-134, -90]]; fill(deep, BLUE(), p, { a: 0.28 }); brush([...deep.slice(1), deep[0]], 3.4, L(p, 0.3, 1), { sharp: true, col: BLUE() }); fill(top, PAGE(), p); brush(top, 5, L(p, 0, 0.5), { sharp: true }); brush([[-300, -150], [-160, -154], [-86, -150], [30, -146], [96, -150], [200, -154], [300, -150]], 3, L(p, 0.2, 0.8)); hatch(32, -212, 40, 52, p, 4); });
def('mask', (p, t, o) => { const m = [[-84, -236], [-34, -262], [34, -262], [84, -236], [80, -150], [44, -86], [0, -62], [-44, -86], [-80, -150]]; fill(m, o.dark ? INK() : PAGE(), p, { sharp: false }); brush([...m, m[0], m[1]], 5, p); const c = o.dark ? PAGE() : INK(); for (const k of [-1, 1]) fill([[k * 18, -184], [k * 38, -198], [k * 62, -186], [k * 40, -172]], c, p, { sharp: false }); brush(o.sad ? [[-30, -108], [0, -128], [30, -108]] : [[-32, -130], [0, -110], [32, -130]], 4.5, p, { col: c }); brush([[82, -216], [118, -190], [96, -150], [122, -112]], 2.4, L(p, 0.6, 1), { col: RED() }); });
def('knot', (p, t, o) => { const u = o.untie || 0; brush(Array.from({ length: 150 }, (_, i) => { const k = i / 149, a = k * 38 + h(3) * 6, r = 74 * Math.sin(k * Math.PI) ** 0.45 * (1 - u); return [(k - 0.5) * (130 + 330 * u) + Math.cos(a) * r * (0.7 + 0.3 * Math.sin(k * 17)), -130 + Math.sin(a * 1.13) * r]; }), 3.2, p, { taper: 0.2 }); brush([[-250, -130], [-150, -124], [-(65 + 165 * u), -130]], 3.2, L(p, 0, 0.2), { col: RED() }); brush([[65 + 165 * u, -130], [180, -138], [260, -128]], 3.2, L(p, 0.85, 1), { col: RED() }); });
def('roots', (p, t) => { brush([[-190, 0], [-60, -3], [80, 2], [190, 0]], 3.4, p); brush([[0, -4], [2, -46], [0, -62]], 4.5, p); for (const k of [-1, 1]) { const leaf = [[0, -58], [k * 22, -86], [k * 46, -82], [k * 24, -60]]; fill(leaf, GREEN(), p, { sharp: false }); brush([...leaf, leaf[0]], 2.6, p); } const root = (x, y, a, len, w, d, start) => { if (!d) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; brush([[x, y], [(x + x2) / 2 + (h(x + d) - 0.5) * 22, (y + y2) / 2], [x2, y2]], w, L(p, start, start + 0.3), { col: d > 2 ? INK() : RED() }); root(x2, y2, a - 0.5, len * 0.74, w * 0.68, d - 1, start + 0.16); root(x2, y2, a + 0.45, len * 0.7, w * 0.68, d - 1, start + 0.16); }; root(0, 2, 1.57, 54, 6, 4, 0.15); root(0, 2, 2.4, 70, 4, 3, 0.25); root(0, 2, 0.7, 70, 4, 3, 0.25); });
def('cage', (p, t, o) => { brush([[0, -330], [0, -288]], 3, p); brush(oval(0, -298, 11), 3, p); brush([[-90, -180], [-72, -256], [0, -288], [72, -256], [90, -180]], 4.5, p); brush([[-90, -180], [-90, -20]], 4.5, p); brush([[90, -180], [90, -20]], 4.5, p); for (const x of [-60, -30, 0, 30, 60]) brush([[x, -20], [x, -240 - (60 - Math.abs(x)) * 0.7]], 2.2, L(p, 0.3, 0.9)); solid(box(-104, -22, 208, 22), 4, p); if (o.bird !== false) { brush([[-58, -92], [58, -92]], 3, p); O.bird(4, -96, 0.9, L(p, 0.6, 1), t); } if (o.open) { brush([[90, -130], [150, -156], [156, -66], [90, -40]], 3.4, p, { col: RED(), sharp: true }); } });
def('shadow', (p, t, o) => { const g = 1 + 0.04 * Math.sin(t); fill([[-10, 0], [-150 * g, -80], [-190 * g, -240 * g], [-156, -300 * g], [-112, -268], [-120, -190], [-60, -110], [30, 0]], INK(), p, { sharp: false, a: 0.3 }); person(20, 0, 1, p, { coat: o.coat || 'amber', t }); });
def('couch', (p) => { const c = [[-190, -60], [-186, -150], [-150, -166], [-120, -130], [-110, -80], [150, -80], [170, -104], [196, -96], [190, -42], [-186, -38]]; fill(c, lc(T.rose), p, { sharp: false, a: 0.85 }); brush([...c, c[0]], 4.5, p); for (const x of [-160, 160]) brush([[x, -40], [x + (x < 0 ? -12 : 12), 0]], 6, p); brush([[-108, -62], [180, -60]], 2.4, L(p, 0.6, 1)); });
def('tether', (p, t) => { const r = [[-176, -20], [-164, -70], [-118, -86], [-78, -54], [-86, -6], [-140, 0]]; fill(r, lc(T.slate), p); brush([...r, r[0]], 4.5, p, { sharp: true, taper: 0 }); hatch(-128, -42, 40, 30, p, 4); const bx = 120 + Math.sin(t * 1.3) * 10, by = -260 + Math.cos(t * 1.7) * 9, f = 0.75 + 0.25 * Math.sin(t * 7); brush([[-110, -62], [10, -166], [bx, by]], 2.6, L(p, 0.3, 0.9), { col: RED() }); for (const k of [-1, 1]) { const wg = [[bx, by], [bx + k * 52 * f, by - 38], [bx + k * 48 * f, by - 4], [bx + k * 34 * f, by + 26]]; fill(wg, PAGE(), p, { sharp: false }); brush([...wg, wg[0]], 3.2, L(p, 0.6, 1)); } brush([[bx, by - 12], [bx, by + 18]], 5, p); });
def('boat', (p, t) => { const r = Math.sin(t * 1.2) * 0.04; ctx.rotate(r); const b = [[-130, -44], [-84, -6], [84, -6], [138, -48], [50, -34], [-60, -34]]; fill(b, INK(), p); brush([...b, b[0]], 3, p, { sharp: true }); person(-6, -26, 0.55, p, { silhouette: true, t }); O.water(0, 8, 0.8, p, t); });
def('brain', (p) => { const b = [[-30, -96], [-96, -100], [-132, -144], [-122, -196], [-80, -232], [-20, -248], [50, -242], [108, -212], [130, -164], [108, -118], [54, -104], [30, -76], [4, -78], [-2, -100], [-30, -96]]; fill(b, lc(T.rose), p, { sharp: false, a: 0.7 }); brush(b, 4.5, p); [[[-96, -168], [-70, -196], [-46, -166], [-18, -190]], [[-20, -226], [4, -200], [36, -214], [62, -190]], [[-60, -128], [-28, -150], [2, -130], [34, -154], [70, -136]], [[66, -170], [92, -184], [108, -160]]].forEach((l, i) => brush(l, 3, L(p, 0.4 + i * 0.1, 0.8 + i * 0.05))); });

// ── sociology ──
def('crowd', (p, t, o) => { const n = o.n || 34, red = o.one ?? 17; for (let i = 0; i < n; i++) { const row = i % 3, x = -390 + (i * 780) / n + (h(i) - 0.5) * 24, y = -row * 30, k = 0.4 - row * 0.035; person(x, y, k, L(p, (i / n) * 0.6, (i / n) * 0.6 + 0.4), { silhouette: true, coat: i === red ? 'amber' : 'fog', t, ph: i }); } });
def('network', (p, t, o) => { const N = [[0, -170], [-190, -260], [-220, -90], [-60, -40], [170, -60], [230, -210], [60, -300], [-330, -190], [320, -110]]; const E = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 7], [2, 7], [4, 8], [5, 8], [1, 6], [3, 4]]; E.forEach(([a, b], i) => brush([N[a], N[b]], 2.4, L(p, i * 0.04, i * 0.04 + 0.4), { sharp: true, col: SOFT(), taper: 0 })); N.forEach(([x, y], i) => { const k = i ? 1 : 1.35, yy = y + Math.sin(t * 1.3 + i) * 4; round(x, yy, 30 * k, 30 * k, 3.6, L(p, i * 0.05, i * 0.05 + 0.5), { fill: !i ? lc(T.rose) : PAGE() }); dot(x, yy - 8 * k, 8 * k, INK(), p); fill([[x - 15 * k, yy + 18 * k], [x - 9 * k, yy + 3 * k], [x + 9 * k, yy + 3 * k], [x + 15 * k, yy + 18 * k]], INK(), p, { sharp: false }); }); });
def('city', (p, t) => { [[-290, 70, 150], [-214, 90, 240], [-118, 64, 180], [-48, 96, 300], [54, 74, 130], [134, 80, 220], [220, 70, 110]].forEach(([x, w, hh], i) => { const q = L(p, i * 0.07, i * 0.07 + 0.5); solid(box(x, -hh, w, hh), 3.6, q); for (let y = -hh + 24; y < -22; y += 34) for (let dx = 18; dx < w - 12; dx += 26) { const lit = h(x + y + dx) > 0.82; fill(box(x + dx - 6, y, 12, 16), lit ? RED() : SOFT(), q, { a: lit ? 1 : 0.55 }); } }); brush([[-340, 0], [340, 0]], 4, p); });
def('factory', (p, t) => { for (const x of [-150, -92]) { solid([[x - 18, 0], [x - 13, -230], [x + 13, -230], [x + 18, 0]], 4, L(p, 0, 0.5)); for (let i = 0; i < 4; i++) { const k = (t * 0.18 + i / 4 + x * 0.01) % 1; if (p > 0.7) blot(x + k * 120, -250 - k * 130, 22 + k * 40, T.mist, 0.34 * (1 - k), i); } } solid([[-60, 0], [-60, -130], [10, -172], [10, -130], [80, -172], [80, -130], [150, -172], [150, 0]], 4.5, L(p, 0.2, 0.9)); for (let x = -36; x < 140; x += 52) solid(box(x, -84, 30, 30), 3, L(p, 0.5, 1), { fill: lc(T.rose) }); });
def('school', (p, t) => { solid(box(-170, -140, 340, 140), 4, L(p, 0, 0.6)); solid([[-70, -140], [0, -210], [70, -140]], 4, L(p, 0.2, 0.7)); round(0, -160, 17, 17, 3, p); brush([[0, -160], [0, -172]], 2.4, p); brush([[0, -160], [9, -156]], 2.4, p); solid(box(-26, -70, 52, 70), 3.6, p, { fill: lc(T.rose) }); for (const x of [-138, -86, 58, 110]) for (const y of [-116, -62]) solid(box(x, y, 30, 34), 2.8, L(p, 0.5, 1)); brush([[0, -210], [0, -262]], 3, p); solid([[0, -262], [38 + Math.sin(t * 3) * 3, -250], [0, -238]], 2.6, L(p, 0.6, 1), { fill: RED() }); });
def('phone', (p, t, o) => { const r = [[-74, -18], [-74, -282], [-56, -298], [56, -298], [74, -282], [74, -18], [56, -2], [-56, -2]]; fill(r, PAGE(), p); brush([...r, r[0]], 5.5, p, { sharp: true, taper: 0 }); brush([[-20, -276], [20, -276]], 5, p); for (let i = 0; i < 4; i++) { const q = L(p, 0.4 + i * 0.12, 0.7 + i * 0.1), y = -238 + i * 56 - (o.scroll ? (t * 30) % 56 : 0); if (y < -250 || y > -50) continue; dot(-44, y + 12, 11, i % 2 ? SOFT() : RED(), q); brush([[-22, y + 6], [46, y + 6]], 3, q); brush([[-22, y + 20], [20, y + 20]], 2.4, q, { col: SOFT() }); } });
def('pyramid', (p, t, o) => { const H = 290, W2 = 210, n = o.levels || 4; for (let i = 0; i < n; i++) { const y0 = -(H * i) / n, y1 = -(H * (i + 1)) / n, w0 = W2 * (1 - i / n), w1 = W2 * (1 - (i + 1) / n); solid([[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], 4, L(p, i * 0.18, i * 0.18 + 0.45), { fill: i === n - 1 ? lc(T.rose) : PAGE() }); if (i < n - 1) for (let k = 0; k < (n - i) * 2 - 2; k++) person(-w1 + 22 + k * ((w1 * 2 - 44) / Math.max(1, (n - i) * 2 - 3)), y0 - 5, 0.26, L(p, 0.6, 1), { silhouette: true, t, ph: k }); } });
def('wall', (p, t, o) => { const rows = 6, bw = 92, bh = 40; for (let r = 0; r < rows; r++) for (let c = 0; c < 5; c++) { const x = -220 + c * bw - (r % 2 ? bw / 2 : 0); if (o.broken && r > 2 && c > 1 && c < 4) continue; const x0 = Math.max(x, -220), x1 = Math.min(x + bw, 220); if (x1 - x0 > 8) solid(box(x0, -(r + 1) * bh, x1 - x0, bh), 3.4, L(p, r * 0.11, r * 0.11 + 0.4), { fill: h(r * 7 + c) > 0.82 ? lc(T.rose) : PAGE() }); } });
def('bridge', (p) => { brush([[-360, -96], [360, -96]], 6, p); brush([[-270, -96], [-170, -190], [0, -230], [170, -190], [270, -96]], 4.5, L(p, 0.2, 0.9)); for (let i = -5; i <= 5; i++) { const x = i * 46; brush([[x, -96], [x, -230 + (x * x) / 560]], 2.4, L(p, 0.5, 0.9 + i * 0.01)); } for (const x of [-270, 270]) { solid(box(x - 26, -94, 52, 94), 4, p); } person(-40, -98, 0.4, L(p, 0.8, 1), { silhouette: true }); });

// ── politics (no real people, flags or party signs) ──
def('podium', (p, t, o) => { if (o.speaker !== false) person(0, -84, 0.92, L(p, 0.3, 1), { pose: 'speak', coat: 'fog', t }); solid([[-72, -148], [72, -148], [54, 0], [-54, 0]], 5, L(p, 0, 0.6), { fill: lc(T.paper) }); solid(box(-86, -162, 172, 16), 4, p); round(0, -90, 22, 22, 3.4, p, { fill: lc(T.rose) }); for (const k of [-1, 1]) { brush([[k * 30, -162], [k * 22, -196]], 3, L(p, 0.6, 1)); dot(k * 21, -200, 8, INK(), L(p, 0.7, 1)); } });
def('ballotBox', (p, t, o) => { const k = o.drop ?? (t * 0.45) % 1; const py = -262 + Math.min(1, k * 1.5) * 112; solid([[-30, py - 44], [32, py - 50], [38, py + 8], [-24, py + 14]], 3.4, L(p, 0.6, 1), { fill: lc(T.cream) }); brush([[-12, py - 22], [-2, py - 10], [20, py - 34]], 4.5, L(p, 0.7, 1), { col: RED() }); solid(box(-104, -140, 208, 140), 5, L(p, 0, 0.6)); solid(box(-118, -160, 236, 22), 4.5, L(p, 0.2, 0.7), { fill: lc(T.rose) }); brush([[-44, -150], [44, -150]], 6, p); hatch(46, -122, 44, 104, p, 4); });
def('parliament', (p) => { solid(box(-250, -30, 500, 30), 4, L(p, 0, 0.4)); for (let i = 0; i < 7; i++) { const x = -204 + i * 68; solid(box(x - 12, -156, 24, 126), 3.2, L(p, 0.15 + i * 0.05, 0.6 + i * 0.05)); } solid(box(-234, -184, 468, 28), 4, L(p, 0.4, 0.8)); solid([[-240, -184], [0, -250], [240, -184]], 4.5, L(p, 0.5, 0.9)); brush([[-56, -236], [-44, -290], [0, -312], [44, -290], [56, -236]], 4, L(p, 0.6, 1)); brush([[0, -312], [0, -350]], 3, L(p, 0.8, 1)); dot(0, -354, 8, RED(), p); });
def('seats', (p, t, o) => { const share = o.share ?? 0.55; const S = []; for (let r = 0; r < 5; r++) { const R = 130 + r * 44, n = 11 + r * 4; for (let i = 0; i < n; i++) S.push([Math.PI + (i / (n - 1)) * Math.PI, R]); } S.sort((a, b) => a[0] - b[0]); S.forEach(([a, R], i) => { const x = Math.cos(a) * R, y = -16 + Math.sin(a) * R, q = L(p, (i / S.length) * 0.7, (i / S.length) * 0.7 + 0.3); if (i < S.length * share) dot(x, y, 13, RED(), q); else brush(oval(x, y, 11.5), 2.8, q); }); });
def('throne', (p, t, o) => { solid([[-70, -110], [-78, -286], [-40, -262], [0, -322], [40, -262], [78, -286], [70, -110]], 5, L(p, 0, 0.6), { fill: lc(T.rose) }); solid(box(-106, -116, 212, 36), 5, p); for (const k of [-1, 1]) { solid(box(k * 92 - 15, -180, 30, 64), 4, p); solid(box(k * 84 - 13, -82, 26, 82), 4, p); } if (o.crown !== false) O.crown(0, -118, 0.52, L(p, 0.6, 1), t); });
def('crown', (p) => { const c = [[-80, -8], [-96, -118], [-46, -64], [0, -140], [46, -64], [96, -118], [80, -8]]; fill(c, RED(), p, { a: 0.9 }); brush([...c, c[0]], 5, p, { sharp: true, taper: 0 }); for (const [x, y] of [[-96, -128], [0, -152], [96, -128]]) dot(x, y, 10, INK(), p); brush([[-78, -28], [78, -28]], 3, p); });
def('puppet', (p, t) => { const sw = Math.sin(t * 1.7) * 10; brush([[-96, -356], [96, -356]], 8, p); brush([[0, -376], [0, -336]], 8, p); [[-92, -356, -54, -150 + sw], [-30, -356, 0, -196], [30, -356, 0, -196], [92, -356, 54, -150 - sw]].forEach(([x, y, a, b], i) => brush([[x, y], [a, b]], 1.8, L(p, 0.3, 0.8), { sharp: true, col: RED(), taper: 0 })); round(0, -178, 22, 22, 4, p); solid([[-18, -152], [18, -152], [30, -76], [-30, -76]], 4, p, { fill: lc(T.paper) }); brush([[-16, -144], [-40, -120 + sw], [-54, -150 + sw]], 4, p); brush([[16, -144], [40, -120 - sw], [54, -150 - sw]], 4, p); brush([[-10, -76], [-26 + sw, -40], [-20 + sw, -6]], 4, p); brush([[10, -76], [28 + sw, -40], [22 + sw, -6]], 4, p); });
def('pawn', (p, t, o) => { const q = o.dark ? INK() : PAGE(); fill([[-60, 0], [-48, -24], [-20, -40], [-16, -128], [16, -128], [20, -40], [48, -24], [60, 0]], q, p); brush([[-16, -128], [-20, -40], [-48, -24], [-60, 0], [60, 0], [48, -24], [20, -40], [16, -128]], 4.5, p, { sharp: true }); solid(box(-32, -142, 64, 14), 4, p, { fill: q }); round(0, -172, 30, 30, 4.5, p, { fill: q }); });
def('king', (p, t, o) => { const q = o.dark ? INK() : PAGE(); fill([[-74, 0], [-56, -30], [-26, -52], [-20, -190], [20, -190], [26, -52], [56, -30], [74, 0]], q, p); brush([[-20, -190], [-26, -52], [-56, -30], [-74, 0], [74, 0], [56, -30], [26, -52], [20, -190]], 4.5, p, { sharp: true }); solid(box(-40, -206, 80, 16), 4, p, { fill: q }); solid([[-28, -208], [-38, -254], [38, -254], [28, -208]], 4.5, p, { fill: q }); brush([[0, -256], [0, -306]], 6, p, { col: RED() }); brush([[-18, -286], [18, -286]], 6, p, { col: RED() }); });
def('megaphone', (p, t) => { const m = [[-110, -150], [-60, -166], [78, -250], [96, -72], [-60, -118], [-110, -126]]; solid(m, 5, p, { fill: lc(T.rose) }); brush([[-52, -116], [-40, -44], [-14, -48], [-24, -112]], 4.5, p, { sharp: true }); for (let i = 0; i < 3; i++) { const R = 44 + i * 36 + ((t * 36) % 36); brush([[100 + R * 0.62, -160 - R * 0.62], [100 + R, -160], [100 + R * 0.62, -160 + R * 0.62]], 4 - i * 0.7, L(p, 0.6 + i * 0.1, 0.9 + i * 0.05), { col: RED() }); } });
def('newspaper', (p, t, o) => { solid([[-140, -236], [140, -246], [146, -8], [-134, 0]], 4.5, p); brush([[-112, -204], [114, -212]], 13, L(p, 0.3, 0.7)); solid(box(-114, -176, 100, 82), 3, L(p, 0.4, 0.8), { fill: lc(T.slate) }); for (let i = 0; i < 9; i++) { const right = i < 4, y = right ? -170 + i * 22 : -74 + (i - 4) * 14; brush([[right ? 6 : -112, y], [112, y - (right ? 3 : 2)]], 2.6, L(p, 0.4 + i * 0.05, 0.7 + i * 0.03), { col: SOFT() }); } if (o.stamp) brush(oval(46, -104, 52, 30), 5, L(p, 0.8, 1), { col: RED() }); });
def('barbedWire', (p, t, o) => { for (const x of [-300, 0, 300]) brush([[x, 0], [x + 4, -190]], 9, p); for (const y of [-150, -96, -44]) { brush([[-330, y], [-150, y + 10], [0, y], [150, y + 10], [330, y]], 2.8, p); for (let x = -280; x <= 280; x += 70) { const yy = y + 8 * Math.abs(Math.sin((x / 150) * Math.PI / 2)); brush([[x - 10, yy - 12], [x + 10, yy + 12]], 3.2, L(p, 0.5, 1), { sharp: true }); brush([[x + 10, yy - 12], [x - 10, yy + 12]], 3.2, L(p, 0.5, 1), { sharp: true }); } } if (o.bird) O.bird(90, -152, 0.8, L(p, 0.8, 1), t); });
def('protest', (p, t) => { const who = [[-240, 'fog'], [-130, 'aqua'], [-20, 'amber'], [96, 'fog'], [206, 'ok']]; who.forEach(([x, coat], i) => { const q = L(p, i * 0.1, i * 0.1 + 0.55), bob = Math.sin(t * 2 + i) * 5; person(x, 0, 1, q, { pose: 'raise', coat, hair: HAIRS[(i * 2) % 7], t, ph: i }); if (i % 2 === 0) { brush([[x + 44, -198], [x + 46, -262 + bob]], 3.4, q); solid(box(x + 2, -322 + bob, 90, 60), 3.6, q, { fill: i === 2 ? lc(T.rose) : PAGE() }); brush([[x + 18, -302 + bob], [x + 76, -303 + bob]], 3, q); brush([[x + 24, -284 + bob], [x + 68, -285 + bob]], 3, q); } }); });

export const ink = O;
export const INK_NAMES = Object.keys(O);
export const SKY_ITEMS = ['sun', 'moon', 'birds', 'enso'];
export const GROUPS = {
  nature: ['sun', 'moon', 'mountain', 'hill', 'pine', 'tree', 'bareTree', 'grass', 'birds', 'bird', 'water', 'path', 'lamp', 'bench', 'house'],
  philosophy: ['cave', 'scales', 'labyrinth', 'mirror', 'ladder', 'hourglass', 'signpost', 'boulder', 'statue', 'door', 'enso'],
  psychology: ['head', 'brain', 'iceberg', 'mask', 'knot', 'roots', 'cage', 'shadow', 'couch', 'tether', 'boat'],
  sociology: ['crowd', 'network', 'city', 'factory', 'school', 'phone', 'pyramid', 'wall', 'bridge'],
  politics: ['podium', 'ballotBox', 'parliament', 'seats', 'throne', 'crown', 'puppet', 'pawn', 'king', 'megaphone', 'newspaper', 'barbedWire', 'protest'],
};
/** the ground line most scenes stand on */
export const ground = (y, p = 1, x0 = 120, x1 = W - 120) => brush([[x0, y], [x0 + (x1 - x0) * 0.3, y + 3], [x0 + (x1 - x0) * 0.68, y - 2], [x1, y + 1]], 3.6, eo(clamp(p)));
