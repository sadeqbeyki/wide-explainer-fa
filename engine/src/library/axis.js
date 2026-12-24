// Number line from 0 (right) to `max` (left) with named markers (e.g. effect sizes). RTL. Markers closer than 220 px get their numbers spread apart and the later label lifted, with a thin stem.
// items: [{ v, t0, label, col }]; o.max defaults to 0.5. Pure function of lt (local time). Written in lie-1 for the effect-size axis.
import { ctx, clamp, TAU } from '../core/lib.js';
import { T, glow, text, pop, tag } from '../core/world.js';

const dr = (lt, t0, d = 0.9) => clamp((lt - t0) / d);
const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
export function axis(lt, cx, y, w, items, o = {}) {
  const max = o.max || 0.5, X = (v) => cx + w / 2 - (v / max) * w;
  glow(() => { ctx.beginPath(); ctx.moveTo(cx + w / 2, y); ctx.lineTo(cx - w / 2, y); }, T.mist, 3, dr(lt, 0, 0.8), w * 1.2, 0.8);
  text('۰', cx + w / 2, y + 52, 44, { f: 'num', col: T.mist }); text(fa(max), cx - w / 2, y + 52, 44, { f: 'num', col: T.mist });
  text('هیچ تفاوتی', cx + w / 2, y + 112, 34, { f: 'note', col: T.mist }); text('تفاوت بیشتر', cx - w / 2, y + 112, 34, { f: 'note', col: T.mist });
  // markers closer than 220 px would stack their numbers and labels: spread the numbers apart and lift the later label one level, with a thin stem to its dot
  const xs = items.map((it) => X(it.v)), lx = xs.slice(), ty = items.map(() => y - 190);
  for (let i = 1; i < items.length; i++) { const d = Math.abs(xs[i - 1] - xs[i]); if (d < 220) { const sh = (220 - d) / 2, dir = xs[i - 1] >= xs[i] ? 1 : -1; lx[i - 1] += dir * sh; lx[i] -= dir * sh; ty[i] = y - 260; } }
  items.forEach((it, i) => { const k = pop(lt, it.t0, 0.35); if (k <= 0) return; const x = xs[i], c = it.col || T.amber;
    ctx.save(); ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 20 * k; ctx.beginPath(); ctx.arc(x, y, 17 * k, 0, TAU); ctx.fill(); ctx.restore();
    if (Math.abs(lx[i] - x) > 1) glow(() => { ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(lx[i], y - 50); }, c, 2.5, k, 80, 0.7);
    text(fa(it.v.toFixed(2)), lx[i], y - 96, 78, { f: 'num', col: c, sc: k, glow: true }); tag(it.label, lx[i], ty[i], 44, 'dark', k); });
}

export const meta = { name: 'axis', purpose: 'number line from 0 to max with named markers that pop in (effect sizes), RTL', args: 'lt, cx, y, w, items, o' };

