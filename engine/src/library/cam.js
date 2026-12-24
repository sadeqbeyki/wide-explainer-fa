// Camera zoom: scales everything drawn inside fn() by `s1` about the focal point (fx, fy), from time t0 over d seconds. Zoom out = run it back.
// Pure function of lt (local time). Written in lie-1 for the cue table.
import { ctx, clamp, eio } from '../core/lib.js';

export function cam(lt, t0, d, s1, fx, fy, fn) {
  const s = 1 + (s1 - 1) * eio(clamp((lt - t0) / d));
  ctx.save(); ctx.translate(fx, fy); ctx.scale(s, s); ctx.translate(-fx, -fy); fn(); ctx.restore();
}
export const meta = { name: 'cam', purpose: 'zoom the camera about a point while a group of shapes is drawn (focus on part of a table or chart)', args: 'lt, t0, d, s1, fx, fy, fn' };