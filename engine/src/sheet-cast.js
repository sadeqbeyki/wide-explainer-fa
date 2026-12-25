// The preview sheets of the cast and the cute icons, in the active style:
//   sheet-cast.html?sheet=people | faces | icons | props   (&light=1 = paper world, &t=seconds)
import { setCtx } from './core/lib.js';
import { T, text, setLight, bg } from './core/world.js';
import { ic } from './core/variety.js';
import { THEME } from './theme.js';
import { figure, FACES, HAIRS, ITEMS, CLOTH } from './core/cast.js';
import { icons, ICON_NAMES, FACE_SPOTS } from './core/icons2.js';
import { props, PROP_NAMES } from './core/props.js';
import { sticker } from './core/cute.js';
import { PEOPLE } from './core/people.js';

const q = new URLSearchParams(location.search), which = q.get('sheet') || 'people', t = +(q.get('t') || 2.2), light = q.has('light');
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
const lab = (s, x, y, size = 22) => text(s, x, y, size, { f: /[\u0600-\u06FF]/.test(s) ? 'body' : 'lat', col: T.mist });
(async () => {
  for (const f of [...new Set([...THEME.fontsToLoad, ...Object.values(THEME.FONT).map((f) => f.replace('{s}', 100))])]) await document.fonts.load(f, 'آب Ab');
  setCtx(cx); setLight(light); bg(0, light);
  if (which === 'people') PEOPLE.forEach(([name, o], i) => { const x = 1920 - 140 - (i % 8) * 232, y = 290 + Math.floor(i / 8) * 340; figure(x, y, 0.98 * (o.sc || 1), 1, { ...o, t, ph: i }); lab(name, x, y + 34); });
  else if (which === 'faces') {
    FACES.forEach((f, i) => { const x = 1920 - 120 - i * 240; figure(x, 330, 1.15, 1, { face: f, t, hair: HAIRS[(i + 1) % 8], hairCol: i % 3, skin: i % 4, cloth: Object.values(CLOTH)[i] }); lab(f, x, 368); });
    HAIRS.forEach((h, i) => { const x = 1920 - 80 - i * 160; figure(x, 660, 0.85, 1, { hair: h, skin: i % 4, t, ph: i, hairCol: i % 3, cloth: Object.values(CLOTH)[i % 9] }); lab(h, x, 696, 20); });
    ITEMS.forEach((it, i) => { const x = 1920 - 100 - i * 190; figure(x, 1000, 0.85, 1, { item: it, arms: ['clipboard', 'flask', 'magnifier', 'heart', 'mug', 'mic', 'balloon'].includes(it) ? 'stand' : 'hold', t, ph: i, skin: i % 4, hair: HAIRS[(i + 3) % 8], cloth: Object.values(CLOTH)[(i + 2) % 9] }); lab(it, x, 1036, 20); });
  } else if (which === 'icons') {
    ICON_NAMES.forEach((k, i) => { const x = 1920 - 137 - (i % 7) * 274, y = 130 + Math.floor(i / 7) * 265; icons[k](x, y, 0.82, 1, t, { face: FACE_SPOTS[k] ? 'smile' : null, float: false }); lab(k, x, y + 112); });
  } else {
    PROP_NAMES.forEach((k, i) => { const x = 1920 - 250 - (i % 4) * 470, y = 380 + Math.floor(i / 4) * 340; props[k](x, y, 0.95, 1, k === 'house' || k === 'lamp' ? 1 : t); lab(k, x, y + 36); });
    [['book', 'aqua'], ['bulb', 'amber'], ['building', 'rose'], ['clock', 'mist'], ['lock', 'amber'], ['shield', 'aqua']].forEach(([k, tone], i) => sticker((x, y, s, p) => ic[k](x, y, s, p, t), 1920 - 180 - i * 312, 915, 0.82, 1, t, { tone, shine: i % 2 === 0, face: k === 'bulb' ? 'happy' : null, faceAt: [0, -46, 0.95] }));
  }
  cv.dataset.done = '1'; document.title = 'done';
})();
