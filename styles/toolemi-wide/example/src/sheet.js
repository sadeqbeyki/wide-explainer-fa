// The style sheet of Toolemi Wide, drawn by the style's own code (so it cannot drift from the engine):
//   node tools/snap.mjs "sheet.html" style-sheet.png
import { setCtx, ctx, W, H, Z, TAU } from './core/lib.js';
import { T, TINTS, art, text, tag, glow, halo, wash, pop, fade, setLight, bg, horizon, cloud } from './core/world.js';
import { makeVariety, backdrop, ic, kinetic, donut, lineChart, shareBar, doodle, sticky } from './core/variety.js';
import { chapterCard, twoTone, steps, ringIcon, frame, pageLines, sourceCard, brandMark } from './core/wide.js';

const cv = document.getElementById('cv'), cx = cv.getContext('2d'); const SW = 1920, SH = 1400;
// a panel shows a 1920x1080 scene scaled into a pw x ph window
const panel = (x, y, pw, ph, fn, light = false) => { cx.save(); cx.translate(x, y); cx.beginPath(); cx.roundRect(0, 0, pw, ph, 14); cx.clip(); cx.scale(pw / W, pw / W); setLight(light); fn(); cx.restore(); setLight(false); cx.save(); cx.strokeStyle = 'rgba(232,238,240,.25)'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(x, y, pw, ph, 14); cx.stroke(); cx.restore(); };
const label = (s, x, y, size = 30, col = '#A9BCC6', al = 'left') => { cx.save(); cx.font = `700 ${size}px Shabnam`; cx.fillStyle = col; cx.textAlign = al; cx.textBaseline = 'alphabetic'; cx.direction = /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'; cx.fillText(s, x, y); cx.restore(); };
(async () => {
  for (const f of ['700 100px Shabnam', '400 100px Shabnam', '400 100px Lalezar', '300 100px SGKara', '700 100px Vazirmatn']) await document.fonts.load(f, 'تولمی Ab');
  setCtx(cx); const V = makeVariety(4), t = 3.2;
  cx.fillStyle = '#0A0E1C'; cx.fillRect(0, 0, SW, SH);
  // title
  label('Toolemi Wide', 70, 92, 66, '#E8EEF0'); label('دفترچه‌ی کارآگاه در مه · ۱۶:۹ · 1920×1080', 560, 92, 34, '#F2B33D');
  // three worlds
  const pw = 590, ph = 332, gx = 40, x0 = 70, y0 = 150;
  const worlds = [
    ['۱ · شب (night) — پیش‌فرض، حدود ۶۰٪ صحنه‌ها', false, null, () => { backdrop(t, false, V.profile); halo(1380, 420, 420, T.amber, 0.14); art.head(200, 150, 1.3, 1); art.spiral(200 + 255 * 1.3, 150 + 190 * 1.3, 62 * 1.3, 1); kinetic(['ایده‌ی', 'خیالی'], 1400, 360, 160, 5, { hi: 1, stack: true }); twoTone('خط باریک و درخشان', 'کهربا فقط برای تأکید', 1780, 700, 62, 3, { ruleW: 400 }); brandMark('تولمی', 'فصل ۱ از ۳ · سؤال'); }],
    ['۲ · رنگ فصل (tint) — هر فصل یک میدان رنگی تیره', false, TINTS.teal, () => { backdrop(t, false, V.profile, TINTS.teal); chapterCard(3, '۲', 'شواهد', 'فصل دوم', {}); brandMark('تولمی', 'فصل ۲ از ۳ · شواهد'); }],
    ['۳ · کاغذ (paper) — یک نفس روشن، حدود ۱۵٪', true, null, () => { backdrop(t, true, V.profile); horizon(780, t, { n: 4 }); const r = frame('paper', 1330, 420, 640, 520, 1); pageLines(r[0] + 20, r[1] + 30, r[2] - 40, 9, 1, [2, 3]); twoTone('جمله‌ی نخست روشن', 'جمله‌ی دوم پررنگ', 760, 360, 84, 3, { align: 'center', ruleW: 360, boldCol: '#141A33', topCol: '#5B6B78' }); sticky('نمونه', 260, 640, 220, 0.06, 1, 'amber', 46); brandMark('تولمی', 'فصل ۳ از ۳ · نتیجه'); }],
  ];
  worlds.forEach(([lab, light, tint, fn], i) => { const x = x0 + i * (pw + gx); panel(x, y0, pw, ph, fn, light); label(lab, x + pw, y0 + ph + 38, 25, '#E8EEF0', 'right'); });
  // palette
  const sw = [[T.night, 'شب', '#0B1020'], [T.navy, 'سرمه‌ای', '#141A33'], [T.slate, 'مه تیره', '#2A3A4A'], [T.mist, 'مه روشن', '#A9BCC6'], [T.fog, 'سفید مه', '#E8EEF0'], [T.amber, 'کهربا — تأکید', '#F2B33D'], [T.amberD, 'کهربای کهنه', '#C1884C'], [T.brick, 'آجری — فقط سرنخ و ردّ', '#B6402E'], [T.aqua, 'آبی یخی', '#6FD3E0'], [T.rose, 'مرجانی', '#E8806B'], [T.paper, 'کاغذ', '#E9DFC8'], [T.cream, 'کرم', '#F1EADB']];
  const py = 590; label('پالت — در هر صحنه یک رنگ تأکید؛ آجری فقط برای سرنخ، نخ و ردّ؛ آبی و مرجانی فقط در دسته‌های کوچک و پرکننده', 1850, py - 18, 26, '#E8EEF0', 'right');
  sw.forEach(([c, n, hex], i) => { const x = 1850 - 140 - i * 150; cx.fillStyle = c; cx.beginPath(); cx.roundRect(x, py, 130, 74, 12); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.2)'; cx.stroke(); label(n, x + 65, py + 104, 17, '#E8EEF0', 'center'); label(hex, x + 65, py + 128, 16, '#A9BCC6', 'center'); });
  TINTS && Object.entries(TINTS).forEach(([k, c], i) => { const x = 1850 - 140 - (12 + i) * 150 + 12 * 150 - 12 * 150; });
  // type
  label('حروف (همه OFL)', 1850, 790, 26, '#E8EEF0', 'right');
  cx.save(); cx.textAlign = 'right'; cx.textBaseline = 'middle'; cx.direction = 'rtl';
  cx.fillStyle = '#E8EEF0'; cx.font = '700 54px Shabnam'; cx.fillText('شبنم بولد — کپشن و برچسب‌ها', 1850, 850);
  cx.fillStyle = '#F2B33D'; cx.font = '400 96px Lalezar'; cx.fillText('لاله‌زار — عنوان و عددهای بزرگ ۶۰٪', 1850, 940);
  cx.fillStyle = '#A9BCC6'; cx.font = '300 40px SGKara'; cx.fillText('اس‌جی کارا لایت — یادداشت و برچسب شکل («شکل ۱ · ...»)', 1850, 1020);
  cx.fillStyle = '#E8EEF0'; cx.font = '700 38px Vazirmatn'; cx.direction = 'ltr'; cx.textAlign = 'left'; cx.fillText('Vazirmatn — Latin names (Bella DePaulo), sources, small UI', 70, 850); cx.restore();
  // components
  label('اجزای عریض', 1850, 1090, 26, '#E8EEF0', 'right');
  const cw = 430, chh = 242, cy0 = 1112;
  panel(70, cy0, cw, chh, () => { backdrop(t, false, V.profile); steps(Z.cx, 470, 1100, [{ n: '۱', label: 'سؤال' }, { n: '۲', label: 'شواهد', hot: true }, { n: '۳', label: 'نتیجه' }], 1, [{ from: 0, to: 1, label: 'هشت هفته', hot: true }]); });
  panel(70 + (cw + 40), cy0, cw, chh, () => { backdrop(t, false, V.profile); ringIcon((x, y, s, p) => ic.megaphone(x, y, s, p, t), 1400, 430, 150, 1, 'می‌پرسیم', T.amber); ringIcon((x, y, s, p) => ic.crowd(x, y, s, p, t), 960, 430, 150, 1, 'از چند نفر', T.aqua); ringIcon((x, y, s, p) => ic.chart(x, y, s, p), 520, 430, 150, 1, 'کنار هم', T.rose); });
  panel(70 + 2 * (cw + 40), cy0, cw, chh, () => { backdrop(t, false, V.profile, TINTS.indigo); donut(1330, 450, 210, 0.6, 1, T.amber, 'موافق'); lineChart(180, 250, 760, 400, [30, 34, 33, 41, 38, 52, 60], 1, { hi: 6, hiLabel: '+۳۰' }); });
  panel(70 + 3 * (cw + 40), cy0, cw, chh, () => { backdrop(t, true, V.profile); horizon(800, t, { n: 4 }); sourceCard(2, 0, 'مؤسسه‌ی الف', 'نظرسنجی نمونه', '20XX', { x: 1200, y: 420, w: 900 }); }, true);
  cv.dataset.done = '1'; document.title = 'done';
})();
