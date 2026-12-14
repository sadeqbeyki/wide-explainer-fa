// Two (or three) vertical bars that grow and count up: used to compare shares of one thing (e.g. 32 % vs 14 %).
// Pure function of p (0..1). Amber = the highlighted bar, fog = the other, faint = a control group.
import { ctx, clamp, eo } from '../core/lib.js';
import { T, glow, halo, text, fade } from '../core/world.js';

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
export function barPair(cx, base, w, h, bars, p = 1, o = {}) {
  // bars: [{ v, label, sub, hot, faint }]; RTL: first bar on the right
  const n = bars.length, gap = w / n, max = o.max || Math.max(...bars.map((b) => b.v));
  glow(() => { ctx.beginPath(); ctx.moveTo(cx - w / 2, base); ctx.lineTo(cx + w / 2, base); }, T.mist, 3, clamp(p * 4), w * 1.1, 0.8);
  bars.forEach((b, i) => {
    const x = cx + w / 2 - gap * (i + 0.5), k = eo(clamp((p - 0.12 - i * 0.14) / 0.6)), bh = (b.v / max) * h * k, bw = Math.min(gap * 0.5, 170);
    const col = b.hot ? T.amber : T.fog;
    ctx.save(); ctx.globalAlpha = b.faint ? 0.5 : 1;
    ctx.save(); ctx.globalAlpha *= 0.16; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - bw / 2, base - bh, bw, bh, 10); ctx.fill(); ctx.restore();
    glow(() => { ctx.beginPath(); ctx.roundRect(x - bw / 2, base - bh, bw, bh, 10); }, col, 4, 1, 1500, b.faint ? 0.6 : 1);
    if (b.hot) halo(x, base - bh / 2, bw * 1.6, T.amber, 0.12 * k);
    if (!b.noNum) text(fa(Math.round(b.v * k)) + (b.suffix || '') + (o.unit ?? '٪'), x, base - bh - 52, 84, { f: 'num', col, glow: !!b.hot, sc: clamp(k * 3) });
    text(b.label, x, base + 58, 40, { f: 'cap', col: T.fog, sc: fade(p, 0.1 + i * 0.1, 0.3) });
    if (b.sub) text(b.sub, x, base + 108, 30, { f: 'note', col: T.mist, sc: fade(p, 0.2 + i * 0.1, 0.3) });
    ctx.restore();
  });
}
export const meta = { name: 'barPair', purpose: 'two or three vertical bars counting up, one highlighted amber, to compare shares', args: 'cx, base, w, h, bars:[{v,label,sub,hot,faint}], p, {max, unit}' };
