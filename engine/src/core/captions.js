// Captions for long videos: KEY-PHRASE captions (not word-by-word). Each script line has "caps": "phrase one | phrase two";
// a phrase is 2-7 words that carry the point of what is being said; "*" marks the ONE amber word. They sit in the caption zone
// (y 925) so they never collide with the picture, fade in on the first word, and stay until the next phrase.
// The FULL narration for viewers who need it goes to a separate subtitle file (scripts/srt.py -> .srt / .vtt), which YouTube shows as real captions.
// script.json: "captions": "phrase" (default) | "off". Per line: "nocap": true hides captions for that line.
import { ctx, Z, W, clamp, eo, isRTL } from './lib.js';
import { RGB } from './world.js';
import { THEME } from '../theme.js';
import { T, lineWords, anchorChunks } from './timing.js';

export const CAP = { y: Z.capY, size: 54, maxW: 1360 };
export const END = { s: 0 };   // seconds of end screen at the end (set from script.json "endScreen")
let caps = [], mode = 'phrase';
const isLat = (s) => /[A-Za-z]/.test(s) && !/[\u0600-\u06FF]/.test(s);
const mergeLatin = (ws) => { const out = []; for (const w of ws) { const l = out[out.length - 1]; if (l && isLat(l.txt) && isLat(w.txt)) { l.txt += ' ' + w.txt; l.hi = l.hi || w.hi; } else out.push({ ...w }); } return out; };

export function buildCaptions(script) {
  caps = []; mode = script.captions || 'phrase'; END.s = script.ending ? Math.max(script.endScreen ?? 0, (script.ending.seconds ?? 8) + (script.ending.logo ?? 3)) : script.endScreen ?? 20; if (mode === 'off') return caps;
  script.lines.forEach((ln, i) => {
    if (ln.nocap) return;
    const chunks = (ln.caps || '').split('|').map((s) => s.trim()).filter(Boolean); if (!chunks.length) return;
    const ws = lineWords(i); if (!ws.length) return;
    anchorChunks(ws, chunks).forEach((a, j) => { if (!a.found) console.warn(`caption not found in the spoken words (line ${i}): ${chunks[j]} — check the phrase or the ORDER of the phrases`); caps.push({ line: i, s: ws[a.idx].s - 0.05, words: mergeLatin(chunks[j].split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') }))) }); });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.9 && next.line !== c.line ? lineEnd + 0.5 : next.s) : Math.min(T.dur, lineEnd + 0.5); });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  if (mode === 'off') return; if (END.s > 0 && t > T.dur - END.s) return;   // keep the end screen clean
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size, RTL = c.words.some((w) => isRTL(w.txt)), a = eo(clamp(lt / 0.25));
  ctx.save(); ctx.font = THEME.FONT.cap.replace('{s}', size); ctx.letterSpacing = '0px';
  c.words.forEach((w) => { ctx.direction = isRTL(w.txt) ? 'rtl' : 'ltr'; w.w = ctx.measureText(w.txt).width; });
  const sp = size * 0.28, width = (ws) => ws.reduce((x, w) => x + w.w, 0) + sp * Math.max(0, ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) { let best = null; for (let i = 1; i < c.words.length; i++) { const x = c.words.slice(0, i), y = c.words.slice(i), m = Math.max(width(x), width(y)); if (!best || m < best.m) best = { m, l: [x, y] }; } lines = best.l; }
  const lh = size * 1.25, bw = Math.min(CAP.maxW + 100, Math.max(...lines.map(width)) + 90), bh = lines.length * lh + 30, cy = CAP.y - (lines.length - 1) * lh * 0.5 + (1 - a) * 14;
  ctx.globalAlpha = a; ctx.fillStyle = `rgba(${RGB.glass},.78)`; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, cy - bh / 2, bw, bh, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((ln, li) => {
    let x = RTL ? width(ln) / 2 : -width(ln) / 2; const y = cy - ((lines.length - 1) * lh) / 2 + li * lh;
    for (const w of ln) { ctx.direction = isRTL(w.txt) ? 'rtl' : 'ltr'; if (RTL) x -= w.w; const px = W / 2 + x; ctx.fillStyle = w.hi ? THEME.T.amber : THEME.captionText; ctx.fillText(w.txt, px, y); if (w.hi) ctx.fillRect(px, y + size * 0.5, w.w, 4); x = RTL ? x - sp : x + w.w + sp; }
  });
  ctx.restore();
}
