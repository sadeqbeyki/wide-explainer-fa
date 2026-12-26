// places.js - whole settings, drawn line after line by a magic quill: home, city, sea, forest, mountain, room.
//   place(name, p, t, o)   p 0..1 = the drawing (give it 3 to 4 seconds), t = time (idle motion)
//   o: { x, y, s (moves / scales the 1920×1080 composition), quill: false, magic: false }
// The quill draws the strokes one after another, stardust trails behind it, then watercolour blooms into the drawing.
// Compositions keep y 200..830; captions own the bottom. Colours from the style's tokens. Pure functions of p and t.
import { ctx, clamp } from './lib.js';
import { T, lc, blot } from './world.js';
import { brush, sample, fill, oval, PAGE } from './ink.js';

const h = (i) => { const v = Math.sin(i * 57.3 + 4.7) * 24634.6345; return v - Math.floor(v); };
const line = (pts, w = 4, o = {}) => ({ pts, w, sharp: true, ...o });
const curve = (pts, w = 4, o = {}) => ({ pts, w, sharp: false, ...o });
const rect = (x, y, w, hh, lw = 4, o = {}) => line([[x, y + hh], [x, y], [x + w, y], [x + w, y + hh], [x, y + hh]], lw, o);
const ring = (x, y, r, w = 3.6, o = {}) => curve(oval(x, y, r, r), w, o);
const pine = (x, base, hh, w = 3.4) => [line([[x, base], [x, base - hh]], w + 0.6), ...[0.82, 0.62, 0.42, 0.22].map((k, i) => curve([[x - hh * (0.09 + i * 0.045), base - hh * (k - 0.09)], [x, base - hh * k - 12], [x + hh * (0.09 + i * 0.045), base - hh * (k - 0.09)]], w))];
const smoke = (x, y) => curve([[x, y], [x + 26, y - 40], [x - 4, y - 80], [x + 34, y - 124], [x + 16, y - 166]], 2.6, { col: 'mist' });
const windowAt = (x, y, w, hh) => [rect(x, y, w, hh, 3), line([[x + w / 2, y], [x + w / 2, y + hh]], 2), line([[x, y + hh / 2], [x + w, y + hh / 2]], 2)];

// each place: { strokes (drawn in this order), washes: [x, y, r, token, alpha], fills: [points, token, alpha] }
const PLACES = {
  home: () => ({
    strokes: [curve([[140, 800], [600, 792], [1100, 802], [1780, 794]]), line([[720, 796], [720, 560], [1140, 560], [1140, 796]], 5), line([[680, 576], [930, 380], [1182, 576]], 5.5), line([[1040, 468], [1040, 396], [1090, 396], [1090, 508]]), line([[880, 796], [880, 660], [956, 660], [956, 796]]), ring(938, 730, 6),
      ...windowAt(764, 620, 80, 76), ...windowAt(1008, 620, 80, 76), smoke(1066, 388),
      curve([[1420, 796], [1412, 690], [1428, 600]], 9), curve([[1428, 600], [1340, 590], [1312, 510], [1372, 470], [1380, 400], [1470, 392], [1530, 450], [1580, 500], [1540, 586], [1428, 600]], 4),
      ...[250, 310, 370, 430, 490, 550].map((x) => line([[x, 796], [x, 720], [x + 12, 706], [x + 24, 720], [x + 24, 796]], 3)), line([[240, 752], [596, 752]], 3),
      curve([[900, 802], [880, 822], [902, 838]], 3), curve([[940, 802], [930, 822], [968, 838]], 3)],
    fills: [[[[686, 574], [930, 384], [1176, 574]], 'rose', 0.8], [[[880, 796], [880, 660], [956, 660], [956, 796]], 'amber', 0.75], [rectPts(764, 620, 80, 76), 'gold', 0.6], [rectPts(1008, 620, 80, 76), 'gold', 0.6]],
    washes: [[1446, 490, 140, 'ok', 0.26], [930, 600, 330, 'gold', 0.07], [380, 760, 190, 'ok', 0.14]],
  }),
  city: () => {
    const B = [[230, 130, 250], [372, 150, 400], [540, 120, 300], [678, 170, 500], [872, 130, 350], [1022, 160, 450], [1200, 120, 270], [1340, 150, 380]];
    const strokes = [line([[130, 780], [1790, 780]], 5)];
    B.forEach(([x, w, hh], i) => { strokes.push(rect(x, 780 - hh, w, hh, 4.2)); if (i === 3) strokes.push(line([[x + w / 2, 780 - hh], [x + w / 2, 780 - hh - 70]], 3)); if (i === 1) strokes.push(line([[x, 780 - hh], [x + w / 2, 780 - hh - 60], [x + w, 780 - hh]], 4)); });
    B.forEach(([x, w, hh]) => { for (let y = 780 - hh + 40; y < 740; y += 66) strokes.push(line([[x + 26, y], [x + 52, y]], 5, { col: 'mist' }), line([[x + w - 52, y], [x + w - 26, y]], 5, { col: 'mist' })); });
    strokes.push(line([[1620, 780], [1620, 540], [1650, 524], [1682, 528]], 5), line([[130, 830], [1790, 830]], 3), ...[260, 520, 780, 1040, 1300, 1560].map((x) => line([[x, 856], [x + 110, 856]], 3, { col: 'mist' })));
    const lit = []; B.forEach(([x, w, hh], i) => { for (let y = 780 - hh + 40, k = 0; y < 740; y += 66, k++) if (h(i * 9 + k) > 0.62) lit.push([rectPts(x + (h(k + i) > 0.5 ? 24 : w - 54), y - 11, 30, 22), 'gold', 0.9]); });
    return { strokes, fills: lit, washes: [[1682, 556, 80, 'gold', 0.3], [640, 420, 280, 'aqua', 0.1], [1250, 450, 260, 'rose', 0.1]] };
  },
  sea: (t) => {
    const wave = (y, x0, len, i) => curve(Array.from({ length: 9 }, (_, k) => [x0 + (k * len) / 8 + Math.sin(t * 0.8 + i) * 16, y + (k % 2 ? -13 : 8)]), 3.4 - i * 0.12, { col: i % 3 === 1 ? 'aqua' : 'fog' });
    const bob = Math.sin(t * 1.3) * 6, bx = 820;
    return {
      strokes: [curve([[130, 520], [700, 514], [1300, 524], [1790, 516]], 3.6), ring(1400, 360, 74, 4, { col: 'amber' }),
        line([[bx - 150, 624 + bob], [bx + 160, 624 + bob], [bx + 100, 682 + bob], [bx - 96, 682 + bob], [bx - 150, 624 + bob]], 5), line([[bx, 624 + bob], [bx, 326 + bob]], 5), curve([[bx + 8, 336 + bob], [bx + 118, 450 + bob], [bx + 156, 592 + bob]], 4), line([[bx + 156, 592 + bob], [bx + 8, 592 + bob]], 4), curve([[bx - 8, 390 + bob], [bx - 72, 490 + bob], [bx - 128, 594 + bob], [bx - 8, 594 + bob]], 4),
        ...[[400, 320], [492, 288], [560, 346]].map(([x, y]) => line([[x - 26, y + 8 + Math.sin(t * 4 + x) * 5], [x - 10, y - 7], [x, y + 3], [x + 10, y - 7], [x + 26, y + 8 + Math.sin(t * 4 + x) * 5]], 3.2)),
        curve([[1480, 516], [1560, 462], [1640, 470], [1720, 516]], 3.6),
        wave(700, 330, 620, 1), wave(720, 1080, 520, 2), wave(764, 180, 520, 3), wave(786, 820, 700, 4), wave(826, 420, 560, 5), wave(838, 1220, 500, 6)],
      fills: [[oval(1400, 360, 72, 72, 0, 1), 'amber', 0.85], [[[bx + 8, 340 + bob], [bx + 116, 452 + bob], [bx + 154, 590 + bob], [bx + 8, 590 + bob]], 'rose', 0.6], [[[bx - 148, 626 + bob], [bx + 156, 626 + bob], [bx + 98, 680 + bob], [bx - 94, 680 + bob]], 'fog', 0.85]],
      washes: [[500, 690, 260, 'aqua', 0.2], [960, 750, 320, 'aqua', 0.24], [1430, 700, 260, 'aqua', 0.18], [1400, 360, 110, 'amber', 0.12]],
    };
  },
  forest: () => {
    const far = [[250, 250], [330, 330], [430, 270], [1430, 300], [1540, 240], [1650, 340]], near = [[190, 470], [390, 560], [590, 400], [1300, 420], [1500, 580], [1720, 460]];
    return {
      strokes: [curve([[130, 800], [520, 786], [960, 806], [1400, 788], [1790, 800]]), ...far.flatMap(([x, hh]) => pine(x, 720, hh, 2.4)), ...near.flatMap(([x, hh]) => pine(x, 800, hh, 3.6)),
        curve([[860, 870], [990, 830], [900, 780], [1000, 740], [965, 700]], 3.6), curve([[1010, 870], [1090, 826], [968, 778], [1034, 738], [985, 700]], 3.6),
        line([[700, 800], [700, 768]], 5), curve([[668, 770], [700, 736], [732, 770], [668, 770]], 3.4), ring(1190, 250, 50, 3.6, { col: 'amber' })],
      fills: [[oval(1190, 250, 48, 48, 0, 1), 'amber', 0.85], [[[670, 768], [700, 738], [730, 768]], 'amber', 0.9]],
      washes: [[330, 560, 270, 'ok', 0.22], [1530, 540, 290, 'ok', 0.22], [600, 640, 170, 'ok', 0.16], [1300, 640, 170, 'ok', 0.16], [960, 560, 220, 'aqua', 0.08]],
    };
  },
  mountain: () => ({
    strokes: [curve([[130, 800], [700, 792], [1300, 804], [1790, 796]]), line([[200, 796], [520, 470], [640, 580], [920, 270], [1090, 470], [1180, 420], [1700, 796]], 5), line([[830, 368], [880, 420], [918, 372], [964, 430], [1006, 378]], 3.2), line([[456, 536], [500, 566], [526, 534], [574, 560]], 3),
      curve([[760, 800], [900, 720], [800, 640], [930, 540], [870, 450], [920, 340]], 3, { col: 'mist' }), line([[920, 270], [920, 206]], 3), line([[920, 206], [976, 222], [920, 240]], 3, { col: 'amber' }), ring(1420, 310, 62, 3.6, { col: 'amber' }), ...pine(330, 800, 200), ...pine(1560, 800, 240)],
    fills: [[oval(1420, 310, 60, 60, 0, 1), 'amber', 0.85], [[[920, 208], [972, 222], [920, 238]], 'amber', 0.9]],
    washes: [[860, 560, 320, 'aqua', 0.14], [1300, 700, 220, 'ok', 0.14], [500, 720, 200, 'ok', 0.14]],
  }),
  room: () => ({
    strokes: [line([[130, 800], [1790, 800]], 5), rect(760, 250, 400, 320, 5), line([[960, 250], [960, 570]], 3.4), line([[760, 410], [1160, 410]], 3.4), line([[736, 584], [1184, 584]], 5),
      curve([[742, 236], [712, 420], [752, 600]], 3.6, { col: 'mist' }), curve([[1178, 236], [1208, 420], [1168, 600]], 3.6, { col: 'mist' }), ring(1060, 320, 26, 3, { col: 'gold' }),
      curve([[330, 760], [300, 560], [350, 500], [470, 500], [520, 560], [510, 670]], 5), curve([[300, 640], [262, 650], [270, 760], [580, 760], [590, 660], [520, 660], [500, 700], [340, 700], [332, 646], [300, 640]], 4.6), line([[300, 760], [290, 800]], 6), line([[552, 760], [562, 800]], 6),
      line([[1330, 640], [1600, 640]], 5), line([[1360, 640], [1346, 800]], 4), line([[1570, 640], [1584, 800]], 4), line([[1470, 640], [1470, 500]], 4), line([[1416, 500], [1440, 430], [1502, 430], [1526, 500], [1416, 500]], 4), rect(1360, 608, 70, 32, 3.4),
      curve([[1690, 800], [1680, 700]], 3), curve([[1680, 726], [1640, 660], [1668, 640], [1682, 700]], 3), curve([[1682, 704], [1730, 620], [1748, 660], [1684, 730]], 3)],
    fills: [[[[318, 690], [318, 560], [352, 516], [466, 516], [504, 562], [500, 690]], 'rose', 0.55], [[[1418, 498], [1442, 432], [1500, 432], [1524, 498]], 'gold', 0.75]],
    washes: [[960, 400, 250, 'aqua', 0.18], [1470, 540, 190, 'gold', 0.18], [1690, 680, 90, 'ok', 0.25], [420, 640, 200, 'rose', 0.1]],
  }),
};
function rectPts(x, y, w, hh) { return [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]]; }
export const PLACE_NAMES = Object.keys(PLACES);

const measure = (pts) => pts.reduce((a, v, i) => (i ? a + Math.hypot(v[0] - pts[i - 1][0], v[1] - pts[i - 1][1]) : 0), 0);
/** the drawn part of the whole place: each stroke's own progress for a pen position d (0..1) */
function schedule(strokes) {
  const len = strokes.map((s) => Math.max(60, measure(s.pts)) ** 0.75), total = len.reduce((a, b) => a + b, 0);
  let at = 0; return len.map((l) => { const a = at / total; at += l; return [a, at / total]; });
}
/** where the pen is when it has done the fraction d of the drawing */
function tipAt(strokes, sch, d) {
  let i = sch.findIndex(([, b]) => d <= b); if (i < 0) i = strokes.length - 1;
  const [a, b] = sch[i], q = sample(strokes[i].pts, strokes[i].sharp), f = clamp((d - a) / (b - a)) * (q.length - 1), j = Math.min(q.length - 2, Math.floor(f)), u = f - j;
  return [q[j][0] + (q[j + 1][0] - q[j][0]) * u, q[j][1] + (q[j + 1][1] - q[j][1]) * u];
}
const star = (x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
/** a feather quill, its nib at (x, y) */
function quillAt(x, y, t, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.62 + Math.sin(t * 9) * 0.05); ctx.globalAlpha *= a;
  const feather = [[0, -34], [-34, -86], [-30, -160], [4, -214], [34, -156], [28, -90], [4, -40]];
  fill(feather, PAGE(), 1, { sharp: false }); fill(feather, lc(T.rose), 1, { sharp: false, a: 0.6 });
  brush([...feather, feather[0]], 3, 1, {}); brush([[0, 0], [2, -90], [4, -204]], 3.4, 1, {});
  for (let i = 0; i < 4; i++) brush([[2, -80 - i * 28], [-20 + i * 2, -104 - i * 28]], 1.8, 1, {});
  fill([[0, 0], [-7, -26], [7, -26]], lc(T.fog), 1);
  ctx.restore();
}

export function place(name, p = 1, t = 0, o = {}) {
  const make = PLACES[name];
  if (!make) { console.warn(`PLACES: no place called «${name}»`); return; }
  if (p <= 0) return;
  const { strokes, fills, washes } = make(t), sch = schedule(strokes), d = clamp(p / 0.82), bloom = clamp((p - 0.6) / 0.4);
  ctx.save();
  if (o.x || o.y || o.s) { ctx.translate(960 + (o.x || 0), 540 + (o.y || 0)); ctx.scale(o.s || 1, o.s || 1); ctx.translate(-960, -540); }
  // watercolour first (under the lines), blooming once most of the drawing is there
  washes.forEach(([x, y, r, tk, a], i) => { if (bloom <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(1.5, 0.68); blot(0, 0, r * (0.45 + 0.55 * bloom), T[tk] || T.amber, a * bloom * 0.85, i + 2); ctx.restore(); });   // long, flat strokes of watercolour
  fills.forEach(([pts, tk, a]) => fill(pts, lc(T[tk] || T.amber), bloom, { a }));
  strokes.forEach((s, i) => { const [a, b] = sch[i]; brush(s.pts, s.w, clamp((d - a) / (b - a)), { col: s.col ? lc(T[s.col] || T.amber) : undefined, sharp: s.sharp, taper: 0.3 }); });
  if (o.magic !== false) {
    ctx.fillStyle = lc(T.amber); const a0 = ctx.globalAlpha ?? 1;
    // stardust: born where the pen was, drifting up and fading
    for (let k = 1; k <= 22; k++) {
      const born = d - k * 0.009; if (born <= 0 || d >= 1 && p > 0.82 + (22 - k) * 0.006) continue;
      const [x, y] = tipAt(strokes, sch, born), age = k / 22;
      ctx.globalAlpha = a0 * (1 - age) * 0.85; star(x + (h(k) - 0.5) * 70 * age, y - 46 * age + (h(k + 9) - 0.5) * 50 * age, 7 + 14 * h(k + 3) * (1 - age * 0.5));
    }
    // and a few sparks around the finished picture
    if (p > 0.85) for (let k = 0; k < 7; k++) { ctx.globalAlpha = a0 * clamp((p - 0.85) / 0.15) * (0.3 + 0.5 * Math.max(0, Math.sin(t * 2.4 + k * 1.9))); star(240 + h(k) * 1440, 210 + h(k + 20) * 220, 9 + 11 * h(k + 7)); }
    ctx.globalAlpha = a0;
  }
  if (o.quill !== false && d > 0 && p < 0.9) { const [x, y] = tipAt(strokes, sch, d); quillAt(x, y, t, clamp(p / 0.04) * clamp((0.9 - p) / 0.08)); }
  ctx.restore();
}
