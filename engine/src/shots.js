// Wide engine example: a neutral demo narration (invented content) that shows every scene recipe of the wide style:
// the three worlds (night · tint · paper), chapter cards, numbered steps, a source lower-third, ring icons, charts, a device frame,
// two-tone titles and the end screen. Every beat is timed to a spoken word with Wd('word', line).
import { ctx, W, H, Z, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Le, Wd, T as TM } from './core/timing.js';
import { makeVariety, backdrop, doodle, sticky, ic, kinetic, lineChart, donut, shareBar, network, roll, layout } from './core/variety.js';
import { T, TINTS, art, dots, bar, text, num, tag, card, thread, fig, claim, stamp, glow, pop, fade, halo, cloud, horizon } from './core/world.js';
import { chapterCard, twoTone, steps, ringIcon, frame, pageLines, sourceCardOf, chapterMarker, finale, endStart } from './core/wide.js';
import { THEME } from './theme.js';

const draw_ = (lt, t0, d = 0.9) => clamp((lt - t0) / d);
const cnt = (lt, t0, d) => eo(clamp((lt - t0) / d));

export function buildShots(script = {}) {
  const S = [], CUES = [];
  const V = makeVariety(script.seed ?? 1);
  const NCH = (script.chapters || []).length - 1;                              // chapters after the intro
  const DG = ['', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const chap = (n) => chapterMarker(DG[n], DG[NCH], script.chapters[n].title);
  const add = (o) => { const i = S.length; o.trans = o.trans || (i === 0 ? 'mist' : V.nextTrans()); S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08), cutW = (w, l) => Wd(w, l) - 0.08;
  const bd = (t, o) => backdrop(t, !!o.light, V.profile, o.tint || null);

  // ── 0 · intro ───────────────────────────────────────────────────────────────────────────────────
  { const o = { id: 'S01', at: 0, zoom: 0.05, note: 'night world: kinetic title on the right, a head with a thought on the left' };
    add({ ...o, draw(lt, d, t) { bd(t, o); halo(540, 440, 520, T.amber, 0.14);
      art.head(190, 170, 1.35, draw_(lt, 0.2, 1.4)); art.spiral(190 + 255 * 1.35, 170 + 190 * 1.35, 62 * 1.35, draw_(lt, Wd('خیالی', 0), 1.0));
      kinetic(['ویدیوی', 'نمونه'], 1330, 380, 150, lt - 0.3, { hi: 1, stack: true, gap: 0.3 }); twoTone('یک ایده‌ی', 'گام به گام بررسی می‌شود', 1760, 650, 60, lt - Wd('گام', 0), { align: 'right', ruleW: 360 }); } });
    cue(0.2, 'whoosh', { gain: 0.3 }); cue(Wd('خیالی', 0), 'pop', { gain: 0.4 }); }

  // ── the three steps ─────────────────────────────────────────────────────────────────────────────
  { const st = cut(1), q = Wd('سؤال', 1) - st, e = Wd('شواهد', 1) - st, n = Wd('نتیجه', 1) - st; const o = { id: 'S02', at: st, note: 'numbered steps on a line: question, evidence, result (the node being said lights up)' };
    add({ ...o, draw(lt, d, t) { bd(t, o);
      const hotI = lt >= n ? 2 : lt >= e ? 1 : lt >= q ? 0 : -1;
      steps(Z.cx, 470, 1100, [{ n: '۱', label: 'سؤال', hot: hotI === 0 }, { n: '۲', label: 'شواهد', hot: hotI === 1 }, { n: '۳', label: 'نتیجه', hot: hotI === 2 }], draw_(lt, 0.1, 2.4), []);
      twoTone('برای این کار', 'سه گام داریم', 1760, 190, 84, lt - 0.1, { ruleW: 330 }); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + q, 'tock', { gain: 0.45 }); cue(st + e, 'tock', { gain: 0.45 }); cue(st + n, 'thud', { gain: 0.45 }); }

  // ── chapter 1 ───────────────────────────────────────────────────────────────────────────────────
  { const st = cut(2); const o = { id: 'S03', at: st, tint: TINTS.teal, chapter: chap(1), trans: 'block', zoom: 0.03, note: 'chapter card 1 (tint world)' };
    add({ ...o, draw(lt, d, t) { bd(t, o); chapterCard(lt, '۱', script.chapters[1].title, 'فصل اول', o); } });
    cue(st, 'slide', { gain: 0.35 }); cue(st + 0.5, 'thud', { gain: 0.4 }); }

  { const st = cut(3), pc = Wd('شصت', 3) - st; const o = { id: 'S04', at: st, tint: TINTS.teal, chapter: chap(1), note: 'a donut counts up to 60 % while the narrator says it; people dots on the left' };
    add({ ...o, draw(lt, d, t) { bd(t, o); const k = cnt(lt, pc, 1.7);
      ctx.save(); ctx.globalAlpha = fade(lt, 0.1, 0.5); dots(560, 470, 700, 420, k * 0.6); ctx.restore();
      donut(1360, 440, 190, 0.6, draw_(lt, pc - 0.2, 1.7), T.amber, 'موافق'); twoTone('یک گروه خیالی', 'شصت درصد', 1760, 170, 80, lt - 0.1, { ruleW: 300 }); sourceCardOf(lt, Wd('مؤسسه‌ی', 3) - st, 'demo1', { y: 770 }); } });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 6; i++) cue(st + pc + i * 0.28, 'tock', { gain: 0.22 }); }

  { const st = cutW('یعنی', 3), tn = Wd('ده', 3) - st, six = Wd('شش', 3) - st; const o = { id: 'S05', at: st, tint: TINTS.teal, chapter: chap(1), note: 'ten people in a row, six light up' };
    add({ ...o, draw(lt, d, t) { bd(t, o); const pts = layout('row', 10, { sx: 700, cy: 470 });
      pts.forEach(([x, y], i) => art.person(x, y, 0.95, draw_(lt, 0.05 + i * 0.07, 0.6), { col: i < 6 && lt > six + i * 0.12 ? T.amber : T.fog }));
      num(10 * cnt(lt, tn, 0.6), 1500, 250, 130, T.fog, pop(lt, tn, 0.3)); if (lt > six) text('۶', 560, 250, 150, { f: 'num', col: T.amber, glow: true, sc: pop(lt, six, 0.35) });
      tag('از هر ده نفر', 1500, 700, 54, 'dark', pop(lt, tn, 0.3)); tag('شش نفر', 560, 700, 54, 'amber', pop(lt, six, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + six, 'thud', { gain: 0.45 }); }

  { const st = cut(4), who = 0.3; const o = { id: 'S06', at: st, light: true, chapter: chap(1), note: 'PAPER world: a study page in a frame, the number highlighted, SOURCE lower-third names who published it' };
    add({ ...o, draw(lt, d, t) { bd(t, o); horizon(760, t, { n: 4 });
      const r = frame('paper', 1280, 430, 640, 520, draw_(lt, 0.05, 0.8)); if (r) { pageLines(r[0] + 20, r[1] + 30, r[2] - 40, 9, draw_(lt, 0.5, 1.2), [2, 3]); text('۶۰٪', r[0] + r[2] - 60, r[1] + r[3] - 70, 150, { f: 'num', col: T.amberDeep, align: 'right', sc: pop(lt, Wd('نتیجه', 4) - st, 0.4) }); }
      twoTone('این عدد را', 'منتشر کرد', 640, 330, 90, lt - 0.1, { align: 'center', ruleW: 300, boldCol: THEME.light.fog, topCol: THEME.light.mist });
      sourceCardOf(lt, who, 'demo1', { x: 360, y: 640 }); } });
    cue(st, 'slide', { gain: 0.3 }); cue(st + who, 'pop', { gain: 0.45 }); }

  { const st = cutW('نظرسنجی', 4), nz = Wd('نظرسنجی', 4) - st, cn = Wd('چند', 4) - st, jv = Wd('جواب‌ها', 4) - st; const o = { id: 'S07', at: st, chapter: chap(1), note: 'ring icons: ask → people → answers, with flowing arrows' };
    add({ ...o, draw(lt, d, t) { bd(t, o); const [a, b, c] = layout('row', 3, { sx: 560, cy: 420 });
      ringIcon((x, y, s, p) => ic.megaphone(x, y, s, p, t), a[0], a[1], 150, draw_(lt, nz + 0.1, 0.7), 'می‌پرسیم', T.amber);
      ringIcon((x, y, s, p) => ic.crowd(x, y, s, p, t), b[0], b[1], 150, draw_(lt, cn, 0.7), 'از چند نفر', T.aqua);
      ringIcon((x, y, s, p) => ic.chart(x, y, s, p), c[0], c[1], 150, draw_(lt, jv, 0.7), 'کنار هم', T.rose);
      if (lt > cn) glow(() => { ctx.beginPath(); ctx.moveTo(a[0] - 190, a[1]); ctx.lineTo(b[0] + 190, b[1]); }, T.mist, 3, draw_(lt, cn, 0.6), 400); if (lt > jv) glow(() => { ctx.beginPath(); ctx.moveTo(b[0] - 190, b[1]); ctx.lineTo(c[0] + 190, c[1]); }, T.mist, 3, draw_(lt, jv, 0.6), 400);
      twoTone('یعنی چه؟', 'نظرسنجی', 1760, 190, 70, lt - 0.1, { ruleW: 240 }); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + nz + 0.1, 'pop', { gain: 0.4 }); cue(st + cn, 'pop', { gain: 0.4 }); cue(st + jv, 'pop', { gain: 0.4 }); }

  // ── chapter 2 ───────────────────────────────────────────────────────────────────────────────────
  { const st = cut(5); const o = { id: 'S08', at: st, tint: TINTS.indigo, chapter: chap(2), trans: 'block', zoom: 0.03, note: 'chapter card 2 (tint world)' };
    add({ ...o, draw(lt, d, t) { bd(t, o); chapterCard(lt, '۲', script.chapters[2].title, 'فصل دوم', o); } });
    cue(st, 'slide', { gain: 0.35 }); cue(st + 0.5, 'thud', { gain: 0.4 }); }

  { const st = cut(6), ln = Wd('خطی', 6) - st, rv = Wd('روند', 6) - st, five = Wd('پنج', 6) - st; const o = { id: 'S09', at: st, chapter: chap(2), note: 'a line chart draws itself; one point is marked' };
    add({ ...o, draw(lt, d, t) { bd(t, o); lineChart(260, 250, 1100, 470, [30, 34, 33, 41, 38, 52, 60], draw_(lt, rv, 3.2), { hi: 6, hiLabel: '+۳۰', labels: ['۱', '۲', '۳', '۴', '۵'] });
      twoTone('روند یک شاخص خیالی', 'نمودار خطی', 1760, 190, 78, lt - ln, { ruleW: 330 }); tag('پنج سال', 1500, 500, 56, 'dark', pop(lt, five, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + rv, 'pop', { gain: 0.4 }); }

  { const st = cut(7), sm = Wd('سهم', 7) - st, c1 = Wd('چهل', 7) - st; const o = { id: 'S10', at: st, tint: TINTS.indigo, chapter: chap(2), note: 'a share bar: 40 / 30 / 30' };
    add({ ...o, draw(lt, d, t) { bd(t, o); twoTone('سهم سه گروه خیالی', 'از کل', 1760, 190, 78, lt - 0.1, { ruleW: 260 });
      shareBar(Z.cx, 480, 1300, 170, [{ v: 40, label: 'گروه یک', col: T.amber }, { v: 30, label: 'گروه دو', col: T.aqua }, { v: 30, label: 'گروه سه', col: T.rose }], draw_(lt, c1 - 0.2, 2.2)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + c1, 'thud', { gain: 0.4 }); }

  { const st = cut(8), nk = Wd('نکته‌ی', 8) - st, fq = Wd('فقط', 8) - st, nm = Wd('نام', 8) - st; const o = { id: 'S11', at: st, light: true, chapter: chap(2), note: 'PAPER world: a phone frame, a sticky note "sample only", horizon with clouds' };
    add({ ...o, draw(lt, d, t) { bd(t, o); horizon(780, t, { n: 5 });
      const r = frame('phone', 560, 420, 330, 600, draw_(lt, 0.1, 0.8)); if (r) pageLines(r[0] + 10, r[1] + 40, r[2] - 20, 10, draw_(lt, 0.6, 1.4), [3, 4]);
      twoTone('در ویدیوی واقعی', 'هر عدد با منبعش', 1700, 330, 96, lt - nm + 0.2, { ruleW: 420, boldCol: THEME.light.fog, topCol: THEME.light.mist });
      sticky('فقط نمونه', 1290, 600, 240, 0.06, pop(lt, fq, 0.35), 'amber', 46); doodle('arrow', 1000, 600, 0.9, draw_(lt, nm, 0.8), T.amberDeep); } });
    cue(st, 'slide', { gain: 0.3 }); cue(st + fq, 'pop', { gain: 0.45 }); }

  // ── chapter 3 ───────────────────────────────────────────────────────────────────────────────────
  { const st = cut(9); const o = { id: 'S12', at: st, tint: TINTS.plum, chapter: chap(3), trans: 'block', zoom: 0.03, note: 'chapter card 3 (tint world)' };
    add({ ...o, draw(lt, d, t) { bd(t, o); chapterCard(lt, '۳', script.chapters[3].title, 'فصل سوم', o); } });
    cue(st, 'slide', { gain: 0.35 }); cue(st + 0.5, 'thud', { gain: 0.4 }); }

  { const st = cut(10), sd = Wd('ساده', 10) - st, hz = Wd('همان', 10) - st, mb = Wd('منبع،', 10) - st, ar = Wd('آمدن', 10) - st; const o = { id: 'S13', at: st, tint: TINTS.plum, chapter: chap(3), note: 'kinetic type first (everything appears when said), then a network with a hub called "source"' };
    add({ ...o, draw(lt, d, t) { bd(t, o); const a = 1 - clamp((lt - (mb - 0.4)) / 0.5);
      ctx.save(); ctx.globalAlpha = a; kinetic(['هر چیز', 'همان لحظه', 'ظاهر می‌شود'], 1330, 430, 104, lt - hz + 0.3, { stack: true, hi: 1, gap: 0.45 }); ctx.restore();
      if (lt > mb - 0.4) { network(560, 440, 300, 9, draw_(lt, mb - 0.2, 1.6), t, { hub: 0, labels: { 0: 'منبع' } }); kinetic(['هر منبع', 'پیش از عددش', 'معرفی می‌شود'], 1400, 420, 84, lt - mb, { stack: true, hi: 2, gap: 0.5 }); } } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + hz, 'pop', { gain: 0.4 }); cue(st + mb, 'pop', { gain: 0.45 }); }

  // ── end screen ──────────────────────────────────────────────────────────────────────────────────
  { const st = script.ending ? endStart(script, TM.dur, L(11) - 0.08) : Math.min(L(11) - 0.08, TM.dur - (script.endScreen ?? 20)); const o = { id: 'S14', at: st, chapter: null, nomark: false, note: 'end screen: two tiles kept free for YouTube end-screen elements' };
    add({ ...o, draw(lt, d, t) { bd(t, o); finale(lt, t, script, TM.dur, { title: 'ویدیوی بعدی', title2: 'ادامه‌ی ماجرا', brand: script.brand, cta: script.cta || 'همراه شو' }); } });
    cue(st, 'whoosh', { gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
