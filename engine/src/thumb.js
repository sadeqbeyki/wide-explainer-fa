// The YouTube thumbnail, drawn apart from the video with the style's own fonts and colours (1280 x 720).
//   node tools/snap.mjs thumb.html renders/thumbnail.png      (or: node scripts/wide.mjs thumbnail <project>)
// Reads thumb.json in the project folder:
//   { "art": "assets/thumb-art.png",            the picture WITHOUT any text (from the image model); omit it for the style's own background
//     "focus": [0.5, 0.4],                      which part of the art stays when it is cropped to 16:9 (0..1, x and y)
//     "title": [ { "t": "۱۵۸ نشانه‌ی", "col": "fog" }, { "t": "دروغ", "col": "amber" } ],   pieces in READING order: the first one stands at the RIGHT
//     "label": "یک جمله‌ی کوتاه",              small sentence on a cream label with dark text (optional)
//     "logo": "نام کانال" | { "image": "assets/logo.png" },   bottom left (default: script.json brand; "" = none)
//     "titleAt": "top" | "bottom", "titleSize": 190, "titleDy": 0, "labelDy": 0 }   (Dy = nudge in px, to keep text off the face)
// Face rule: the art may show the person's own face; never the face of another real person.
import { setCtx, W, H } from './core/lib.js';
import { THEME } from './theme.js';
import { T, text, glow, halo, bg, font, setLight } from './core/world.js';

const cv = document.getElementById('cv'), cx = cv.getContext('2d'), K = cv.width / W;   // everything is drawn in the 1920 x 1080 design space
const colOf = (c) => (T[c] || c || T.fog);
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image not found: ' + src)); i.src = src; });
const rtlW = (s, size, role) => { cx.save(); cx.font = font(role, size); cx.direction = 'rtl'; const w = cx.measureText(s).width; cx.restore(); return w; };

async function main() {
  for (const f of [...new Set([...THEME.fontsToLoad, ...Object.values(THEME.FONT).map((x) => x.replace('{s}', 100))])]) await document.fonts.load(f, 'آب Ab');
  const spec = await (await fetch('thumb.json?' + Date.now())).json().catch(() => { throw new Error('thumb.json is missing in the project folder'); });
  let brand = ''; try { brand = (await (await fetch('script.json')).json()).brand || ''; } catch {}
  setCtx(cx); cx.setTransform(K, 0, 0, K, 0, 0); setLight(false);
  if (spec.art) {   // the art, cropped to 16:9 around `focus`
    const im = await loadImg(spec.art), s = Math.max(W / im.width, H / im.height), dw = im.width * s, dh = im.height * s, [fx, fy] = spec.focus || [0.5, 0.5];
    cx.drawImage(im, -(dw - W) * fx, -(dh - H) * fy, dw, dh);
  } else { bg(2.6, false, null); halo(W * 0.3, H * 0.55, 620, T.amber, 0.22); }
  const top = (spec.titleAt || 'top') === 'top';   // a scrim under the title so it reads on any art
  const g = cx.createLinearGradient(0, top ? 0 : H, 0, top ? H * 0.62 : H * 0.38); g.addColorStop(0, `rgba(${THEME.bg.deepRGB},.82)`); g.addColorStop(1, `rgba(${THEME.bg.deepRGB},0)`); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // title: two-colour, reading order = right to left; the pieces are placed by their real widths and shrunk to fit the width, or put on two lines
  const pieces = (Array.isArray(spec.title) ? spec.title : [{ t: String(spec.title || ''), col: 'fog' }]).filter((p) => p.t), R = W - 90, maxW = W - 180, gap = 0.28;
  let size = spec.titleSize || 190; const widthAt = (z) => pieces.reduce((a, p) => a + rtlW(p.t, z, 'num'), 0) + gap * z * (pieces.length - 1);
  let two = false; while (size > 96 && widthAt(size) > maxW) size -= 4; if (widthAt(size) > maxW) two = pieces.length > 1;
  if (two) size = Math.min(size, 150);
  const lines = two ? pieces.map((p) => [p]) : [pieces], lh = size * 1.02, y0 = (top ? 90 + size * 0.82 : H - 90 - (lines.length - 1) * lh) + (spec.titleDy || 0);
  let lastBase = y0;
  lines.forEach((line, li) => { let x = R; const y = y0 + li * lh; lastBase = y; for (const p of line) { const w = rtlW(p.t, size, 'num'); cx.save(); cx.font = font('num', size); cx.direction = 'rtl'; cx.textAlign = 'right'; cx.lineJoin = 'round'; cx.lineWidth = size * 0.11; cx.strokeStyle = T.night; cx.shadowColor = 'rgba(0,0,0,.55)'; cx.shadowBlur = 24; cx.shadowOffsetY = 6; cx.strokeText(p.t, x, y); cx.shadowColor = 'transparent'; cx.fillStyle = colOf(p.col); cx.fillText(p.t, x, y); cx.restore(); x -= w + gap * size; } });
  if (spec.label) {   // a cream label with dark text; only the logo/accent carry colour
    const ls = 70, w = rtlW(spec.label, ls, 'cap') + 90, h = ls * 1.75, x1 = R, y1 = (top ? lastBase + size * 0.42 : lastBase - size - h - 40) + (spec.labelDy || 0);
    cx.save(); cx.fillStyle = T.cream; cx.shadowColor = 'rgba(0,0,0,.4)'; cx.shadowBlur = 20; cx.shadowOffsetY = 6; cx.beginPath(); cx.roundRect(x1 - w, y1, w, h, 22); cx.fill(); cx.shadowColor = 'transparent';
    cx.font = font('cap', ls); cx.direction = 'rtl'; cx.textAlign = 'right'; cx.fillStyle = THEME.light.fog; cx.fillText(spec.label, x1 - 45, y1 + h * 0.67); cx.restore();
  }
  const logo = spec.logo === undefined ? brand : spec.logo;   // bottom left, for identity (small on a phone)
  if (logo) {
    if (logo.image) { const im = await loadImg(logo.image), hh = 90, ww = im.width * hh / im.height; cx.drawImage(im, 70, H - 70 - hh, ww, hh); }
    else { cx.save(); cx.fillStyle = T.amber; cx.beginPath(); cx.arc(86, H - 96, 13, 0, Math.PI * 2); cx.fill(); cx.font = font('cap', 54); cx.direction = 'rtl'; cx.textAlign = 'left'; cx.lineJoin = 'round'; cx.lineWidth = 8; cx.strokeStyle = T.night; cx.strokeText(logo, 116, H - 78); cx.fillStyle = T.fog; cx.fillText(logo, 116, H - 78); cx.restore(); }
  }
  document.title = 'done';
}
main().catch((e) => { console.error(e); document.title = 'ERROR ' + e.message; });
