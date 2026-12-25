// draw(t, shots): renders film time t (a pure function of t). Shared by main.js (browser) and capture.mjs.
// Look: no flashes or punches; a slow push-in during each shot; a transition at the start of every shot (mist by default);
// the channel mark (top left) and the key-phrase caption (bottom) are drawn over everything. The first 0.35 s fade in, the last 0.8 s fade out.
import { W, H, Z, RES, ctx, clamp, eio } from './lib.js';
import { T } from './timing.js';
import { setLight } from './world.js';
import { THEME } from '../theme.js';
import { drawCaption } from './captions.js';
import { trans } from './variety.js';
import { brandMark } from './wide.js';

export function draw(t, S, meta = {}) {
  t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(RES, 0, 0, RES, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; ctx.fillStyle = THEME.fade || '#000'; ctx.fillRect(0, 0, W, H);
  let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  setLight(!!sh.light);
  const push = 1 + (sh.zoom ?? 0.04) * eio(clamp(lt / d)); const [cx, cy] = sh.cam || [Z.cx, Z.cy];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(push, push); ctx.translate(-cx, -cy); sh.draw(lt, d, t); ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; if (i > 0) trans(sh.trans, lt, !!sh.light, 0.7, sh.tint);
  if (!sh.nomark && meta.brand !== false && !meta.clean && (meta.brand || sh.chapter)) brandMark(meta.brand || '', sh.chapter || null, sh.light ? 0.9 : 0.7);
  const fade = Math.min(clamp(t / 0.35), clamp((T.dur - t) / 0.8)); if (fade < 1) { ctx.fillStyle = THEME.fade || '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!meta.clean) drawCaption(t);
}
