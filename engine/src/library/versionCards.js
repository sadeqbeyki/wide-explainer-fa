// A row of small paper cards showing how one phrase changes from version to version (RTL: first card on the right), with arrows between.
import { ctx, clamp, eo } from '../core/lib.js';
import { T, glow, text, fade, pop, RGB } from '../core/world.js';

export function versionCards(cx, cy, w, items, lt, o = {}) {
  // items: [{ title, text, hot, t0 }]; each appears at its own t0 (seconds of local time)
  const n = items.length, gap = w / n, cw = Math.min(gap * 0.78, 470), ch = o.h || 250;
  items.forEach((it, i) => { const x = cx + w / 2 - gap * (i + 0.5), k = pop(lt, it.t0 ?? i * 0.8, 0.4); if (k <= 0) return;
    ctx.save(); ctx.translate(x, cy); ctx.scale(k, k);
    ctx.fillStyle = `rgba(${RGB.glass},.72)`; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 22); ctx.fill(); ctx.shadowColor = 'transparent';
    glow(() => { ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 22); }, it.hot ? T.amber : T.mist, it.hot ? 4 : 2.5, 1, 1500, it.hot ? 1 : 0.7);
    text(it.title, 0, -ch / 2 + 44, 32, { f: 'note', col: T.mist });
    text(it.text, 0, 18, o.size || 46, { f: 'cap', col: it.hot ? T.amber : T.fog, glow: !!it.hot });
    ctx.restore();
    if (i < n - 1) { const k2 = fade(lt, (it.t0 ?? i * 0.8) + 0.5, 0.4); ctx.save(); ctx.globalAlpha = k2; glow(() => { const ax = x - cw / 2 - 14; ctx.beginPath(); ctx.moveTo(ax, cy); ctx.lineTo(ax - gap + cw + 28, cy); ctx.moveTo(ax - gap + cw + 28 + 16, cy - 12); ctx.lineTo(ax - gap + cw + 28, cy); ctx.lineTo(ax - gap + cw + 28 + 16, cy + 12); }, T.mist, 3, 1, 400); ctx.restore(); }
  });
}
export const meta = { name: 'versionCards', purpose: 'a row of cards: one phrase changing from version to version', args: 'cx, cy, w, items:[{title,text,hot,t0}], lt, {h,size}' };
