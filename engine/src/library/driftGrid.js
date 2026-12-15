// A schematic grid with three markers: where an object really was (study), where the person put it the second time (T2) and the third time (T3).
// Shows that the third answer lands near the second one. Illustrative, not to scale. stage: 0 grid, 1 +study, 2 +T2, 3 +T3, 4 +distances.
import { ctx, clamp, eo, TAU } from '../core/lib.js';
import { T, glow, halo, text, fade, pop, RGB } from '../core/world.js';

export function driftGrid(cx, cy, w, h, lt, st = {}) {
  const x0 = cx - w / 2, y0 = cy - h / 2, k0 = eo(clamp(lt / 0.8));
  ctx.save(); ctx.globalAlpha = 0.5 * k0; ctx.strokeStyle = `rgba(${RGB.mist},.45)`; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(x0 + (w * i) / 8, y0); ctx.lineTo(x0 + (w * i) / 8, y0 + h); ctx.stroke(); }
  for (let j = 0; j <= 5; j++) { ctx.beginPath(); ctx.moveTo(x0, y0 + (h * j) / 5); ctx.lineTo(x0 + w, y0 + (h * j) / 5); ctx.stroke(); }
  ctx.restore();
  const S = [cx + w * 0.22, cy + h * 0.22], T2 = [cx - w * 0.10, cy - h * 0.18], T3 = [cx - w * 0.02, cy - h * 0.10];
  const mark = (pt, t0, col, label, ring, dy) => { const k = pop(lt, t0, 0.4); if (k <= 0) return;
    if (ring) glow(() => { ctx.beginPath(); ctx.arc(pt[0], pt[1], 22 * k, 0, TAU); }, col, 4, 1, 300);
    else { halo(pt[0], pt[1], 60, col, 0.2 * k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], 13 * k, 0, TAU); ctx.fill(); }
    text(label, pt[0], pt[1] + dy, 34, { f: 'cap', col, sc: k }); };
  mark(S, st.study ?? 99, T.fog, 'جای اصلی', true, 56);
  mark(T2, st.t2 ?? 99, T.amber, 'جای روز دوم', false, -44);
  mark(T3, st.t3 ?? 99, T.fog, 'روز سوم', false, 50);
  const ln = (a, b, t0, col, dash) => { const k = clamp((lt - t0) / 0.7); if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * eo(k), a[1] + (b[1] - a[1]) * eo(k)); ctx.stroke(); ctx.restore(); };
  if (st.dist != null) { ln(T3, S, st.dist, T.mist, [10, 10]); ln(T3, T2, st.dist + 0.5, T.amber, []); }
}
export const meta = { name: 'driftGrid', purpose: 'schematic grid: original place vs second answer vs third answer (third lands near the second)', args: 'cx, cy, w, h, lt, {study, t2, t3, dist} (times when each appears)' };
