// Engine tests without a browser: every style is composed into a project and its drawing code is run against a recording canvas.
// The default style also has a GOLDEN hash of everything it draws (--dev): if it changes, the look of existing videos changed.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL  ' + m); }, ok = (m) => console.log('ok    ' + m);
const norm = (v) => (typeof v === 'string' ? v.replace(/(\d*\.?\d+)/g, (m) => String(+(+m).toFixed(4))) : v);
const rec = (log) => { const mk = (name) => new Proxy(function () {}, { get: (_, k) => { if (k === 'addColorStop') return (o, c) => log.push(`${name}.stop ${o} ${norm(c)}`); if (k === 'width') return 100; if (k === 'canvas') return { width: 1920, height: 1080 };
  if (k === 'measureText') return (s) => ({ width: String(s).length * 10, actualBoundingBoxAscent: 20, actualBoundingBoxDescent: 6 });
  return (...a) => { log.push(`${name}.${String(k)}(${a.map((x) => (typeof x === 'object' && x ? '[obj]' : norm(x))).join(',')})`); if (/^create(Linear|Radial)Gradient$/.test(String(k))) return mk(name + '.grad'); }; }, set: (_, k, v) => { log.push(`${name}.${String(k)}=${norm(v)}`); return true; } }); return mk('ctx'); };
const compose = (id) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'wide-eng-')); fs.cpSync(path.join(SKILL, 'engine'), d, { recursive: true }); fs.copyFileSync(path.join(SKILL, 'styles', id, 'theme.js'), path.join(d, 'src', 'theme.js')); fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}'); return d; };
const imp = (d, f) => import(pathToFileURL(path.join(d, f)).href);
async function drawAll(d) {
  const log = []; globalThis.__makeCanvas = () => ({ width: 1, height: 1, getContext: () => rec(log) });
  const lib = await imp(d, 'src/core/lib.js'); lib.setCtx(rec(log));
  const world = await imp(d, 'src/core/world.js'), wide = await imp(d, 'src/core/wide.js'), vr = await imp(d, 'src/core/variety.js'), { T, TINTS } = world;
  for (const [light, tint] of [[false, null], [true, null], [false, TINTS.teal], [false, TINTS.rust]]) { world.setLight(light); world.bg(2.5, light, tint); world.mistWipe(0.2, light); }
  world.setLight(false); for (const c of [T.amber, T.aqua, T.rose]) world.halo(300, 300, 100, c, 0.3);
  wide.brandMark('نام', 'فصل ۱', 0.7); wide.brandMark('', 'فصل ۱'); wide.endScreen(1.5, { title: 'a', title2: 'b', brand: 'نام', cta: 'c' }); wide.twoTone('الف', 'ب', 900, 400, 80, 3, {}); wide.sourceCard(2, 0, 'مؤسسه', 'نظرسنجی', '2020', { x: 1200, y: 420, w: 900 });
  wide.chapterCard(3, '۲', 'شواهد', 'فصل دوم', {}); wide.chapterCard(3, '۳', 'یک عنوان نسبتاً بلند که باید در چند خط بشکند و از خط جداکننده رد نشود', 'فصل سوم', {});
  const V = vr.makeVariety(4); vr.backdrop(3.2, false, V.profile); vr.backdrop(3.2, true, V.profile, TINTS.indigo); vr.sticky('نمونه', 260, 640, 220, 0.06, 1, 'amber', 46);
  for (const f of ['conclusionCard', 'dotGrid', 'axis', 'cam']) { try { await imp(d, `src/library/${f}.js`); } catch (e) { fail(`library/${f}.js does not load: ${e.message}`); } }
  const { conclusionCard } = await imp(d, 'src/library/conclusionCard.js'); conclusionCard(3, 'فصل اول');
  const cast = await imp(d, 'src/core/cast.js'), { PEOPLE, cast: pick } = await imp(d, 'src/core/people.js'), ic2 = await imp(d, 'src/core/icons2.js'), pr = await imp(d, 'src/core/props.js'), cu = await imp(d, 'src/core/cute.js');
  const part = [], unset = []; lib.setCtx(new Proxy(rec(part), { get: (t, k) => (k === 'globalAlpha' ? 1 : t[k]), set: (t, k, v) => { if (v === undefined) unset.push(String(k)); t[k] = v; return true; } }));   // recorded apart: the golden hash covers the older drawing code only
  for (const light of [false, true]) { world.setLight(light);
    for (const p of [0.5, 1]) { PEOPLE.forEach(([n, o]) => cast.figure(100, 500, 1, p, { ...o, t: 1.3 })); ic2.ICON_NAMES.forEach((k) => ic2.icons[k](500, 500, 1, p, 1.3, { face: 'smile', shine: true })); pr.PROP_NAMES.forEach((k) => pr.props[k](500, 500, 1, p, 1)); }
    for (const face of cast.FACES) for (const hair of cast.HAIRS) cast.figure(0, 0, 1, 1, { face, hair });
    for (const item of cast.ITEMS) for (const arms of cast.ARM_NAMES) cast.figure(0, 0, 1, 1, { item, arms });
    for (const pose of cast.POSES) cast.figure(0, 0, 1, 1, { pose, outfit: 'dress', acc: ['glasses', 'backpack', 'tie', 'scarf', 'cane', 'drape', 'bow'], beard: true, flip: true });
    cast.crowd(960, 800, 1, 0.7, 2, [{ dx: -100 }, { dx: 100 }]); cu.sticker(() => {}, 0, 0, 1, 1, 0, { face: 'happy', shine: true });
  }
  const ik = await imp(d, 'src/core/ink.js');
  for (const light of [false, true]) { world.setLight(light);
    for (const p of [0.5, 1]) { ik.INK_NAMES.forEach((k) => ik.ink[k](500, 500, 1, p, 1.3, { labels: ['a', 'b'] })); for (const pose of ik.POSES) for (const hair of ik.HAIRS) ik.person(0, 0, 1, p, { pose, hair }); for (const hold of ik.HOLDS) ik.person(0, 0, 1, p, { hold, silhouette: hold === 'bag' }); ik.people(0, 0, 1, p, 1, [{ dx: 0 }, { dx: 50 }]); ik.ground(800, p); }
    for (const inside of ['spiral', 'tree', 'sun', 'door', 'birds', 'knot']) ik.ink.head(0, 0, 1, 1, 1, { inside });
  }
  const pk = await imp(d, 'src/core/pack.js');
  for (const light of [false, true]) { world.setLight(light); for (const p of [0.5, 1]) pk.ICONS.forEach((k) => pk.icon(k, 500, 500, 1, p, 1, { float: true })); }
  if (pk.ICONS.length !== 125 || Object.keys(pk.PACK_GROUPS).length !== 6) fail(`icon pack: ${pk.ICONS.length} icons`);
  const pl = await imp(d, 'src/core/places.js');
  for (const light of [false, true]) { world.setLight(light); for (const p of [0.02, 0.3, 0.7, 0.86, 1]) pl.PLACE_NAMES.forEach((k) => pl.place(k, p, 1.4, { x: 10, s: 0.9 })); }
  if (pl.PLACE_NAMES.length !== 6) fail('places: six are expected');
  if (pk.toneOf('leaf') !== 'ok' || pk.toneOf('gavel') !== 'amber' || pk.toneOf('gavel', { focus: false }) !== 'mist' || pk.toneOf('leaf', { tone: 'mist' }) !== 'mist') fail('icon pack: the colour rule is broken');
  if (Object.keys(pk.NATURAL).some((k) => !pk.ICONS.includes(k))) fail('icon pack: NATURAL names an icon that does not exist');
  const listed = Object.values(ik.GROUPS).flat(); if (listed.length !== ik.INK_NAMES.length || listed.some((k) => !ik.ink[k])) fail('ink: GROUPS and the objects do not match');
  world.setLight(false); lib.setCtx(rec(log));
  if (pick('grandma', { face: 'sad' }).face !== 'sad' || PEOPLE.length < 20 || ic2.ICON_NAMES.length !== 27 || pr.PROP_NAMES.length !== 8) fail('the cast / icon lists are not complete');
  const bad = part.filter((l) => /NaN/.test(l)); if (bad.length || unset.length) fail(`cast draws with a broken value: ${bad[0] || 'undefined ' + unset[0]}`);
  return { log, vr };
}
const styles = fs.readdirSync(path.join(SKILL, 'styles'), { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(SKILL, 'styles', e.name, 'theme.js'))).map((e) => e.name);
let golden = null;
for (const id of styles) {
  try { const d = compose(id), { log, vr } = await drawAll(d); if (!log.length) fail(`${id}: nothing was drawn`); else ok(`${id}: ${log.length} canvas calls`);
    if (id === 'toolemi-wide') golden = crypto.createHash('sha1').update(log.join('\n')).digest('hex');
    if (id === styles[0]) {   // layout('dots') fits any n; line ids and Ws
      for (const n of [1, 58, 120, 300]) { const p = vr.layout('dots', n, { w: 1500, h: 600, cx: 960, cy: 480 }), c = p.cell, X = p.map((q) => q[0]), Y = p.map((q) => q[1]); if (p.length !== n || Math.min(...X) - c / 2 < 210 - 1e-6 || Math.max(...X) + c / 2 > 1710 + 1e-6 || Math.min(...Y) - c / 2 < 180 - 1e-6 || Math.max(...Y) + c / 2 > 780 + 1e-6 || new Set(p.map((q) => q.join())).size !== n) fail(`layout('dots', ${n}) does not fit`); } ok("layout('dots') fits 1, 58, 120, 300 items");
      const tm = await imp(d, 'src/core/timing.js'); tm.T.lines = [{ start: 1, end: 2 }, { start: 3, end: 4 }]; tm.T.words = [{ w: 'سلام', line: 0, start: 1.2, end: 1.5 }]; tm.setIds([{ id: 'a' }, { id: 'b' }]);
      if (tm.L('b') !== 3 || tm.Le('a') !== 2) fail('line ids do not resolve'); else ok('line ids resolve (L, Le)'); const w = tm.Ws('ناموجود', 'b'); if (Math.abs(w - 3.6) > 1e-9 || tm.T.misses.length !== 1) fail('Ws does not record a missing word'); else ok('Ws falls back and records the miss');
      const cp = await imp(d, 'src/core/captions.js'); tm.T.dur = 30; tm.T.words = [{ w: 'سلام', line: 0, s: 1.2, e: 1.5 }]; const c = cp.buildCaptions({ lines: [{ caps: 'سلام' }, {}], endScreen: 0 });
      if (c.length !== 1 || c[0].e !== 2.5) fail('the last caption does not close after its sentence: ' + c[0]?.e); else ok('the last caption closes 0.5 s after its sentence');
    }
  } catch (e) { fail(`${id}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
}
const gf = path.join(SKILL, 'tests', 'golden.json');
if (args.includes('--update-golden')) { fs.writeFileSync(gf, JSON.stringify({ 'toolemi-wide': golden }, null, 1) + '\n'); console.log('golden hash updated: ' + golden); }
else if (args.includes('--dev') && golden) { const g = JSON.parse(fs.readFileSync(gf, 'utf8'))['toolemi-wide']; if (g !== golden) fail('the default style now draws differently from the golden record: if that is intended (you changed the engine on purpose) run  node scripts/wide.mjs test --update-golden  and say so in CHANGELOG.md; if not, something broke the look of existing videos'); else ok('default style draws exactly what the golden record says'); }
process.exit(bad ? 1 : 0);
