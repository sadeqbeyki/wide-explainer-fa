// cute.js - small charm for ANY drawing (old ic.* / art.* icons, props, your own shapes) without changing it.
//   sticker(draw, x, y, s, p, t, o)  soft round backdrop + pop-in bounce + bob; o: { tone: 'amber'|'aqua'|'rose'|'mist', face, faceAt: [x, y, size], onDark (default true: light eyes on the dark blob), shine, r }
//       draw = (x, y, s, p) => ic.book(x, y, s, p)
//   twinkle(x, y, r, t, p)           little sparks that blink around a spot
//   iconFace(kind, x, y, size, t)    a face on an object (FACES of cast.js)
import { ctx, clamp, eob, TAU } from './lib.js';
import { T, lc, halo } from './world.js';
import { face } from './cast.js';
import { tint, line, path as P, tr } from './soft.js';

export function iconFace(kind, x, y, size = 1, t = 0, ph = 0, a = 1, onDark = false) {
  if (a <= 0) return; tr(x, y, size, () => face(kind === true ? 'smile' : kind, t, ph, a, 0, 1, 0, onDark));
}
export function twinkle(x, y, r, t = 0, p = 1, col = T.amber) {
  if (p <= 0) return;
  [[-0.92, -0.62, 1, 0], [0.96, -0.4, 0.72, 2.1], [0.72, 0.7, 0.55, 4.2]].forEach(([dx, dy, k, ph]) => {
    const q = (0.65 + 0.35 * Math.sin(t * 3 + ph)) * p, R = 17 * k * q * (r / 125);
    ctx.save(); ctx.translate(x + dx * r, y + dy * r); ctx.fillStyle = lc(col); ctx.globalAlpha *= 0.95 * p; ctx.beginPath(); ctx.moveTo(0, -R);
    ctx.quadraticCurveTo(0, 0, R, 0); ctx.quadraticCurveTo(0, 0, 0, R); ctx.quadraticCurveTo(0, 0, -R, 0); ctx.quadraticCurveTo(0, 0, 0, -R); ctx.fill(); ctx.restore();
  });
}
export function sticker(draw, x, y, s = 1, p = 1, t = 0, o = {}) {
  if (p <= 0) return; const tone = o.tone || 'mist', r = o.r || 150, k = eob(clamp(p * 1.6)), bob = Math.sin(t * 1.7 + x * 0.01) * 4 * s;
  halo(x, y, r * 1.7 * s, T[tone] || T.amber, 0.14 * clamp(p));
  tr(x, y + bob, s * k, () => {
    const blob = P(() => { for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU, q = r * (1 + 0.045 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 5)); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); });
    ctx.save(); ctx.globalAlpha *= 0.9; ctx.fillStyle = tint(tone + ':.2'); blob(); ctx.fill(); ctx.restore();
    line(blob, T[tone] || T.mist, 3, clamp(p * 1.3), r * 7, 0.75);
    draw(0, 0, 0.72 * (r / 150), clamp(p * 1.4));
    if (o.face) { const [fx, fy, fs] = o.faceAt || [0, 8, 0.6]; iconFace(o.face, fx, fy, fs, t, 0, clamp((p - 0.6) / 0.3), o.onDark !== false); }
  });
  if (o.shine) twinkle(x, y + bob, r * 1.05 * s, t, clamp((p - 0.6) / 0.4));
}
