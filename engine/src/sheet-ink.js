// Preview sheets of the ink kit in the active style: sheet-ink.html?sheet=people|nature|philosophy|psychology|sociology|politics  (&night=1, &t=seconds)
import { setCtx } from './core/lib.js';
import { T, text, setLight, bg } from './core/world.js';
import { THEME } from './theme.js';
import { icon, PACK_GROUPS } from './core/pack.js';
import { place, PLACE_NAMES } from './core/places.js';
import { ink, GROUPS, SKY_ITEMS, person, POSES, HAIRS, HOLDS, COATS } from './core/ink.js';

const q = new URLSearchParams(location.search), which = q.get('sheet') || 'people', t = +(q.get('t') || 2.2), night = q.has('night');
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
const lab = (s, x, y) => text(s, x, y, 24, { f: 'lat', col: T.mist });
(async () => {
  for (const f of [...new Set([...THEME.fontsToLoad, ...Object.values(THEME.FONT).map((f) => f.replace('{s}', 100))])]) await document.fonts.load(f, 'آب Ab');
  setCtx(cx); setLight(night); bg(0, night);
  if (which === 'people') {
    POSES.forEach((pose, i) => { const x = 150 + (i % 12) * 148; person(x, 320, 1, 1, { pose, hair: HAIRS[i % 7], coat: COATS[i % 8], t, ph: i }); lab(pose, x, 356); });
    HAIRS.forEach((hair, i) => { const x = 250 + i * 230; person(x, 620, 1, 1, { hair, coat: COATS[(i + 2) % 8], t }); lab(hair, x, 656); });
    HOLDS.forEach((hold, i) => { const x = 160 + i * 220; person(x, 960, 1, 1, { hold, pose: i === 6 ? 'read' : 'stand', hair: HAIRS[(i + 3) % 7], coat: COATS[(i + 1) % 8], t, ph: i }); lab(hold, x, 996); });
  } else if (which === 'places') {
    PLACE_NAMES.forEach((k, i) => { cx.save(); cx.translate((i % 2) * 960, Math.floor(i / 2) * 345 - 85); cx.scale(0.5, 0.5); place(k, 1, t); cx.restore(); lab(k, (i % 2) * 960 + 480, Math.floor(i / 2) * 345 + 362); });
  } else if (which.startsWith('pack-')) {
    const list = PACK_GROUPS[which.slice(5)] || [];
    list.forEach((k, i) => { const x = 160 + (i % 6) * 320, y = 140 + Math.floor(i / 6) * 265; icon(k, x, y, 0.95, 1, t); lab(k, x, y + 114); });
  } else {
    const list = GROUPS[which] || [], cols = list.length > 12 ? 5 : 4, rows = Math.ceil(list.length / cols), cw = 1920 / cols, ch = 1060 / rows;
    list.forEach((k, i) => { const x = cw * (i % cols) + cw / 2, base = ch * Math.floor(i / cols) + ch - 44, big = ['crowd', 'barbedWire', 'bridge', 'network', 'city', 'mountain', 'hill', 'water', 'protest', 'knot'].includes(k), sc = Math.min(ch / 420, cw / (big ? 780 : 420));
      const sky = SKY_ITEMS.includes(k); ink[k](x, sky ? base - ch * 0.42 : k === 'iceberg' || k === 'roots' ? base - ch * (k === 'roots' ? 0.62 : 0.3) : base, sc * (k === 'enso' ? 0.55 : 1), 1, t, k === 'signpost' ? { labels: ['خطر', 'حسرت'] } : {}); lab(k, x, base + 30); });
  }
  cv.dataset.done = '1'; document.title = 'done';
})();
