// wide.js - components made for long YouTube videos (16:9): chapter cards, the channel mark and chapter marker, source lower-third,
// numbered steps with brackets, ring icons, device / page frames, two-tone titles, the end screen.
// All are pure functions of time like the rest of the kit. Right-to-left: the first item of a row is on the RIGHT.
import { ctx, W, H, Z, clamp, lerp, seg, eo, eio, eob, TAU, isRTL } from './lib.js';
import { THEME } from '../theme.js';
import { source } from './sources.js';
import { T, glow, wash, halo, text, tag, pop, fade, font, lc, isLight, RGB } from './world.js';

const P = (f) => () => { ctx.beginPath(); f(); };

/** the channel mark, top left, small and quiet: brand name + (optionally) the chapter marker under it */
export function brandMark(name = '', chapter = null, a = 0.7) {
  ctx.save(); ctx.globalAlpha = a; const [x, y] = Z.mark, kind = THEME.mark;
  // the logo comes from the style (THEME.mark): a magnifier ring, a dot, a short bar, or nothing
  if (kind === 'magnifier') glow(P(() => { ctx.arc(x + 18, y, 18, 0, TAU); ctx.moveTo(x + 31, y + 13); ctx.lineTo(x + 44, y + 26); }), T.amber, 3, 1, 200);
  else if (kind === 'dot') { ctx.fillStyle = T.amber; ctx.beginPath(); ctx.arc(x + 14, y, 10, 0, TAU); ctx.fill(); }
  else if (kind === 'bar') { ctx.fillStyle = T.amber; ctx.fillRect(x, y - 18, 8, 36); }
  const tx = kind === 'none' ? x : x + 66;
  if (name) text(name, tx, y + 2, 34, { f: 'cap', col: T.fog, align: 'left' });
  if (chapter) text(clipText(chapter, 26, 'note', 560), x, y + 56, 26, { f: 'note', col: T.mist, align: 'left' });
  ctx.restore();
}

/** two-tone title (a light first line, a bold second line): `text('...')`, `t0` = start. size = the bold line's size. Anchored at (x, y), aligned right by default (Persian) */
export function twoTone(top, bold, x, y, size, lt, o = {}) {
  const k1 = fade(lt, 0, 0.4), k2 = fade(lt, 0.18, 0.4), al = o.align || 'right', hi = o.hi || T.amber;
  ctx.save(); ctx.globalAlpha = k1; text(top, x, y - size * 0.95 + (1 - k1) * 14, size * 0.62, { f: 'body', col: o.topCol || T.mist, align: al }); ctx.restore();
  ctx.save(); ctx.globalAlpha = k2; text(bold, x, y + (1 - k2) * 18, size, { f: 'cap', col: o.boldCol || T.fog, align: al }); ctx.restore();
  if (o.rule !== false) { const k3 = eio(seg(lt, 0.35, 1.0)), w = (o.ruleW || 320) * k3, x0 = al === 'right' ? x : al === 'left' ? x : x - w / 2; glow(P(() => { ctx.moveTo(al === 'right' ? x - w : x0, y + size * 0.78); ctx.lineTo(al === 'right' ? x : x0 + w, y + size * 0.78); }), hi, 3.5, 1, 800); }
}

/** a chapter card (shown as its own shot, 2-3 s): big Lalezar number, two-tone title, a horizon line. num e.g. '۲', title, sub (the chapter's question) */
/** width of a string in the style's font (measured, so it is right for any style) */
const textW = (str, size, role = 'cap') => { ctx.save(); ctx.font = font(role, size); const w = ctx.measureText(str).width; ctx.restore(); return w; };
/** break a title at spaces into lines no wider than maxW, at the biggest of `sizes` that gives at most `maxLines` lines; a title that still does not fit at the smallest size is cut with «…» (and reported once) */
export function fitTitle(title, maxW, sizes = [104, 88, 76, 64, 56], maxLines = 3) {
  const words = String(title).split(/\s+/).filter(Boolean); let lines = [String(title)], size = sizes[0];
  for (const sz of sizes) {
    size = sz; lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && textW(t, sz) > maxW) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); if (lines.length <= maxLines) break;
  }
  if (lines.length > maxLines) {
    const cut = clipText(lines.slice(maxLines - 1).join(' '), size, 'cap', maxW); lines = [...lines.slice(0, maxLines - 1), cut];
    if (!fitTitle.warned?.has(title)) { (fitTitle.warned ||= new Set()).add(title); console.warn(`CHAPTER TITLE TOO LONG (cut): «${title}» - shorten it to about 45 characters`); }
  }
  return { size, lines };
}
/** cut a string to maxW with a «…» at the end (by whole words), for small labels that must never run across the picture */
export function clipText(str, size, role, maxW) {
  if (textW(str, size, role) <= maxW) return str; const w = String(str).split(/\s+/); while (w.length > 1 && textW(w.join(' ') + ' …', size, role) > maxW) w.pop(); return w.join(' ') + ' …';
}

export function chapterCard(lt, num, title, sub, o = {}) {
  const x = Z.cx + 520, y = Z.cy, R = Z.cx + 760;   // R = the right edge of the title; the divider stands at Z.cx - 40
  halo(x - 40, y - 40, 520, o.tint ? T.aqua : T.amber, 0.16);
  ctx.save(); ctx.globalAlpha = fade(lt, 0.05, 0.5); text(String(num), Z.cx - 380, y - 10, 520, { f: 'num', col: T.amber, glow: true }); ctx.restore();
  glow(P(() => { ctx.moveTo(Z.cx - 40, Z.cy - 190); ctx.lineTo(Z.cx - 40, Z.cy + 190); }), T.mist, 2.5, eio(seg(lt, 0.1, 0.8)), 500, 0.6);
  const fit = fitTitle(title, R - (Z.cx - 40) - 70);   // a long title is wrapped (up to 3 lines, 104 -> 56 px) and never crosses the divider
  if (fit.lines.length === 1 && fit.size === 104) { twoTone(sub || '', title, R, y + 10, 104, lt - 0.1, { ruleW: 420 }); return; }
  const s = fit.size, n = fit.lines.length, t = lt - 0.1, y0 = y + 10 - (n - 1) * s * 0.55;
  twoTone(sub || '', fit.lines[0], R, y0, s, t, { rule: false });
  for (let i = 1; i < n; i++) { const k = fade(t, 0.18 + 0.12 * i, 0.4); ctx.save(); ctx.globalAlpha = k; text(fit.lines[i], R, y0 + i * s * 1.1 + (1 - k) * 18, s, { f: 'cap', col: T.fog, align: 'right' }); ctx.restore(); }
  const k3 = eio(seg(t, 0.35 + 0.1 * n, 1.0)), w = 420 * k3, yr = y0 + (n - 1) * s * 1.1 + s * 0.78; glow(P(() => { ctx.moveTo(R - w, yr); ctx.lineTo(R, yr); }), T.amber, 3.5, 1, 800);
}

/** the chapter marker for the brand mark: "۲ / ۵ · عنوان" */
export const chapterMarker = (n, total, title) => `فصل ${n} از ${total} · ${title}`;

/** the same card, filled from sources.json (show/say + what_fa + year): use this one, so the card always matches the verified source */
export function sourceCardOf(lt, t0, id, o = {}) { const s = source(id); sourceCard(lt, t0, s.show || s.say, s.what_fa, s.year, o); }

/** a source lower-third: appears while the narrator NAMES a source. kind line + name + year. Sits above the caption zone, right side */
export function sourceCard(lt, t0, who, what, year, o = {}) {
  const k = pop(lt, t0, 0.35); if (k <= 0) return; const w = o.w || 640, h = 124, x = o.x ?? (W - Z.margin - w / 2), y = o.y ?? 760;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = isLight() ? `rgba(${RGB.ink},.92)` : `rgba(${RGB.glass},.82)`; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = T.amber; ctx.fillRect(w / 2 - 8, -h / 2 + 14, 4, h - 28);
  text(who, w / 2 - 34, -22, 40, { f: isRTL(who) ? 'cap' : 'lat', col: T.fog, raw: true, align: 'right' }); text(what + (year ? ' · ' + year : ''), w / 2 - 34, 28, 30, { f: isRTL(what) ? 'body' : 'lat', col: T.mist, raw: true, align: 'right' });
  ctx.restore();
}

/** numbered steps on a line with brackets under spans: nodes [{ n, label, hot }], spans [{ from, to, label }] (indices). RTL: node 0 on the right */
export function steps(x, y, w, nodes, p = 1, spans = []) {
  const n = nodes.length, px = (i) => x + w / 2 - (i / Math.max(1, n - 1)) * w;
  glow(P(() => { ctx.moveTo(x + w / 2 + 40, y); ctx.lineTo(x - w / 2 - 40, y); }), T.mist, 3, clamp(p * 1.6), w * 1.2, 0.8);
  nodes.forEach((nd, i) => { const k = pop(p, 0.15 + i * 0.14, 0.35); if (k <= 0) return; const cx = px(i); ctx.save(); ctx.translate(cx, y); ctx.scale(k, k);
    ctx.fillStyle = nd.hot ? T.amber : `rgba(${RGB.glass},.92)`; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fill(); ctx.restore();
    glow(P(() => ctx.arc(cx, y, 40 * k, 0, TAU)), nd.hot ? T.amber : T.fog, 3.5, 1, 1);
    text(String(nd.n), cx, y + 2, 38, { f: 'num', col: nd.hot ? T.ink : T.fog, sc: k }); if (nd.label) text(nd.label, cx, y + 84, 32, { f: 'body', col: T.mist, sc: k }); });
  spans.forEach((s, i) => { const k = fade(p, 0.5 + i * 0.15, 0.4); if (k <= 0) return; const a = px(s.from), b = px(s.to), yy = y + 140; ctx.save(); ctx.globalAlpha = k;
    glow(P(() => { ctx.moveTo(a, yy - 20); ctx.quadraticCurveTo(a, yy, a - 24 * Math.sign(a - b), yy); ctx.lineTo(b + 24 * Math.sign(a - b), yy); ctx.quadraticCurveTo(b, yy, b, yy - 20); }), T.amberD, 3, 1, 900);
    text(s.label, (a + b) / 2, yy + 56, 44, { f: 'cap', col: s.hot ? T.amber : T.fog, glow: !!s.hot }); ctx.restore(); });
}

/** an icon inside a ring (explainer-style). draw(x, y, s, p) draws the icon; label under it */
export function ringIcon(draw, x, y, r, p = 1, label = '', c = T.amber) {
  const k = pop(p, 0, 0.4); if (k <= 0) return;
  halo(x, y, r * 1.8, c, 0.18 * k);
  glow(P(() => ctx.arc(x, y, r * k, 0, TAU)), c, 3.5, 1, 1); wash(P(() => ctx.arc(x, y, r * k, 0, TAU)), T.aqua, T.amber, x - r, y - r, r * 2, r * 2, 0.18);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.98, 0, TAU); ctx.clip(); draw(x, y, (r / 150) * 0.66 * k, clamp(p * 1.6)); ctx.restore();
  if (label) text(label, x, y + r + 54, 38, { f: 'cap', col: T.fog, sc: k });
}

/** a device / page frame to show a SOURCE or a screen: kind 'phone' | 'tablet' | 'paper'. Returns the inner rectangle [x, y, w, h] to draw into */
export function frame(kind, x, y, w, h, p = 1) {
  const r = kind === 'paper' ? 14 : 34, c = kind === 'paper' ? T.paper : T.fog;
  const path = () => { ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); };
  const k = clamp(p * 1.2); if (k <= 0) return null;
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = kind === 'paper' ? `rgba(${RGB.paper},.96)` : `rgba(${RGB.glass},.82)`; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; path(); ctx.fill(); ctx.restore();
  glow(path, kind === 'paper' ? T.amberD : c, 3.5, p, (w + h) * 2.2);
  if (kind === 'phone') { glow(P(() => { ctx.moveTo(x - 24, y - h / 2 + 24); ctx.lineTo(x + 24, y - h / 2 + 24); ctx.moveTo(x - 20, y + h / 2 - 22); ctx.lineTo(x + 20, y + h / 2 - 22); }), T.mist, 3, p, 100); }
  return [x - w / 2 + 28, y - h / 2 + 50, w - 56, h - 100];
}
/** fake text lines for a page / screen (a study page): n lines, some highlighted (hot = indices) */
export function pageLines(x, y, w, n, p = 1, hot = [], seedN = 3) {
  for (let i = 0; i < n; i++) { const k = fade(p, i * 0.07, 0.3), ww = w * (0.55 + 0.45 * Math.abs(Math.sin(i * 3.1 + seedN))); if (k <= 0) continue; const yy = y + i * 34;
    if (hot.includes(i)) { ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = T.amber; ctx.fillRect(x + w - ww, yy - 11, ww, 22); ctx.restore(); }
    glow(P(() => { ctx.moveTo(x + w, yy); ctx.lineTo(x + w - ww * k, yy); }), isLight() || true ? '#5A5040' : T.mist, 3, 1, 1, 0.9); }
}

/** the end screen: two soft tiles for YouTube end-screen elements (a next video + a playlist/subscribe), left empty on purpose.
 *  lt = seconds since the end screen began. YouTube places its own elements in Studio; keep these zones free. */
export function endScreen(lt, o = {}) {
  const k = fade(lt, 0, 0.6), tiles = [[Z.cx + 520, 470], [Z.cx - 520, 470]], tw = 760, th = 428;
  tiles.forEach(([x, y], i) => { ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.setLineDash([16, 14]); ctx.strokeStyle = lc(T.mist); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th / 2, tw, th, 28); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = `rgba(${RGB.fog},.04)`; ctx.fill(); ctx.restore(); });
  ctx.save(); ctx.globalAlpha = k; text(o.title || 'ویدیوی بعدی', Z.cx + 520, 190, 44, { f: 'cap', col: T.fog }); text(o.title2 || 'ادامه‌ی ماجرا', Z.cx - 520, 190, 44, { f: 'cap', col: T.fog }); ctx.restore();
  halo(Z.cx, 800, 300, T.amber, 0.18 * k); ctx.save(); ctx.globalAlpha = k; text(o.brand || '', Z.cx, 770, 120, { f: 'num', col: T.amber, glow: true }); text(o.cta || 'همراه شو', Z.cx, 850, 40, { f: 'cap', col: T.mist }); ctx.restore();
}

// ---------- pictures (screenshots, photos): list them in script.json "images": { "name": "assets/file.png" } ----------
export const IMG = {};
export async function loadImages(script) {
  for (const [k, src] of Object.entries(script.images || {})) { const im = new Image(); im.src = src; await im.decode().catch(() => { throw new Error(`picture "${k}" not found or unreadable: ${src}`); }); IMG[k] = im; }
}

/** a framed picture with a slow zoom to one part and a marker highlight. Regions are fractions of the picture [x, y, w, h].
 *  o: { box: [x, y, w, h] on screen, zoom: [..] region to move to, zoomAt, zoomFor, highlight: [[..]], hlAt, credit, reconstructed: true } */
export function photo(lt, name, o = {}) {
  const im = IMG[name]; if (!im) throw new Error('photo(): no picture named ' + name);
  const [bx, by, bw, bh] = o.box || [260, 150, 1400, 620], k = fade(lt, 0, 0.45), z = eio(seg(lt, o.zoomAt ?? 1e9, (o.zoomAt ?? 1e9) + (o.zoomFor ?? 1.2)));
  const s0 = Math.min(bw / im.width, bh / im.height), r = o.zoom || [0, 0, 1, 1], s1 = Math.min(bw / (r[2] * im.width), bh / (r[3] * im.height));
  const s = lerp(s0, s1, z), px = lerp(0.5, r[0] + r[2] / 2, z) * im.width, py = lerp(0.5, r[1] + r[3] / 2, z) * im.height;
  const fw = Math.min(bw, im.width * s), fh = Math.min(bh, im.height * s), fx = bx + (bw - fw) / 2, fy = by + (bh - fh) / 2;
  const clampC = (c, size, view) => (size <= view ? size / 2 : clamp(c, view / 2, size - view / 2)), ox = fx + fw / 2 - clampC(px * s, im.width * s, fw), oy = fy + fh / 2 - clampC(py * s, im.height * s, fh);
  ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 18); ctx.clip(); ctx.drawImage(im, ox, oy, im.width * s, im.height * s);
  const h = eo(seg(lt, o.hlAt ?? 1e9, (o.hlAt ?? 1e9) + 0.6));
  if (h > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ffd84d'; for (const [x, y, w, hh] of o.highlight || []) ctx.fillRect(ox + x * im.width * s, oy + y * im.height * s, w * im.width * s * h, hh * im.height * s); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = T.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 18); ctx.stroke();
  const note = [o.reconstructed ? 'تصویر بازسازی‌شده' : '', o.credit || ''].filter(Boolean).join(' · ');
  if (note) text(note, fx + fw / 2, fy + fh + 30, 24, { f: 'note', col: T.mist });
  ctx.restore();
}

// ---------- the ending: video suggestions → a typed two-language card → the logo. script.json "ending": { "fa", "en", "seconds": 8, "logo": 3 } ----------
export const endParts = (script) => ({ card: script.ending?.seconds ?? 8, logo: script.ending?.logo ?? 3 });
/** when the ending shot starts: with the last paragraph, at least 5 s of suggestions before the card, never more than 20 s before the end (YouTube's window) */
export function endStart(script, dur, lastStart) { const p = endParts(script); return Math.max(dur - 20, Math.min(lastStart, dur - p.card - p.logo - 5)); }
function wrap(s, size, fk, max) { ctx.font = font(fk, size); const out = ['']; for (const w of s.split(' ')) { const tryL = out.at(-1) ? out.at(-1) + ' ' + w : w; if (out.at(-1) && ctx.measureText(tryL).width > max) out.push(w); else out[out.length - 1] = tryL; } return out; }
/** text appearing letter by letter as if typed, with a cursor. Lines keep their place: each starts at its final right (fa) or left (en) edge */
function typed(str, n, y, size, fk, col, rtl, t) {
  const lines = wrap(str, size, fk, 1500); let left = n, done = false;
  ctx.save(); ctx.font = font(fk, size); ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  lines.forEach((ln, i) => {
    if (done || left <= 0) return;
    const full = ctx.measureText(ln).width, x = Z.cx + (rtl ? full / 2 : -full / 2), part = ln.slice(0, left), ly = y + i * size * 1.5;
    ctx.fillText(part, x, ly);
    if (left <= ln.length || i === lines.length - 1) { const w = ctx.measureText(part).width; if (Math.floor(t * 2) % 2 === 0 || left < ln.length) ctx.fillRect(rtl ? x - w - 10 : x + w + 6, ly - size * 0.45, 4, size * 0.9); done = true; }
    left -= ln.length + 1;
  });
  ctx.restore(); return lines.length;
}
/** draw(lt, d, t) of the ending shot: finale(lt, t, script, T.dur, {...endScreen options}) */
export function finale(lt, t, script, dur, o = {}) {
  const e = script.ending, p = endParts(script), cardAt = dur - p.card - p.logo, logoAt = dur - p.logo;
  if (!e || t < cardAt) return endScreen(lt, o);
  if (t < logoAt) {
    const c = t - cardAt, type = p.card - 2, nf = e.fa.length, ne = (e.en || '').length, cps = Math.max(18, (nf + ne) / Math.max(1, type - 0.4));
    ctx.save(); ctx.globalAlpha = fade(c, 0, 0.3);
    const faN = Math.floor(c * cps), enT = c - nf / cps - 0.4;
    const rows = typed(e.fa, faN, 330, 62, 'cap', T.fog, true, c);
    if (e.en && enT > 0) typed(e.en, Math.floor(enT * cps), 330 + rows * 93 + 90, 44, 'body', T.mist, false, c);
    ctx.restore(); return;
  }
  const k = fade(t - logoAt, 0, 0.5), im = e.image && IMG[e.image];
  halo(Z.cx, 480, 420, T.amber, 0.2 * k); ctx.save(); ctx.globalAlpha = k;
  if (im) { const s = Math.min(640 / im.width, 320 / im.height); ctx.drawImage(im, Z.cx - im.width * s / 2, 480 - im.height * s / 2, im.width * s, im.height * s); }
  else text(o.brand || '', Z.cx, 480, 170, { f: 'num', col: T.amber, glow: true });
  ctx.restore();
}
