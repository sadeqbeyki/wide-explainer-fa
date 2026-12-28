// Variety check for a wide video: reads src/shots.js and warns when the video repeats itself.
//   node tools/variety_lint.mjs [--expect N]   (run from the project folder, before rendering; N = the shot count `capture.mjs check` lists: the lint then refuses to say OK if it read a different number)
// Counts, per shot, which icons / figures / motion graphics / marks it uses. Warns about: the same motif in two shots in a row,
// a motif used in more than 2 shots (more than shots/12 when there are over 40), too few different motion graphics for the length, no transition other than mist, no new-kit motif at all.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(path.join(ROOT, 'src/shots.js'), 'utf8');
// A shot is found by its id ('S01', 'S83' ...) wherever it is written: { id: 'S01' }, mk('S01', ...), shot('S12', ...), chapterShot('S30', ...).
const hits = [...src.matchAll(/['"](S\d{2,3})['"]/g)], first = new Map(); for (const m of hits) if (!first.has(m[1])) first.set(m[1], m.index);
const starts = [...first.entries()].sort((a, b) => a[1] - b[1]); const shots = starts.map(([id, at], i) => ({ id, code: src.slice(at, i + 1 < starts.length ? starts[i + 1][1] : src.length) }));
const expectI = process.argv.indexOf('--expect'), expect = expectI > 0 ? +process.argv[expectI + 1] : null;   // `node tools/variety_lint.mjs --expect 83`: the number `capture.mjs check` lists
const KINDS = { art: /\bart\.(\w+)\(/g, icon: /\bic\.(\w+)\b/g, icon2: /\bicons\.(\w+)\b/g, prop: /\bprops\.(\w+)\b/g, person: /\b(figure|crowd|person|people)\(/g, ink: /\bink\.(\w+)\b/g, pack: /\bicon\('([\w-]+)'/g, place: /\bplace\('(\w+)'/g, mark: /\bdoodle\(\s*'(\w+)'/g, graphic: /\b(lineChart|donut|shareBar|network|timeline|ledger|orbit|venn|pyramid|flow|kinetic|roll|dots|bar|sticky)\(/g, card: /\b(card|researcher)\(/g };
const used = shots.map((s) => { const o = {}; for (const [k, re] of Object.entries(KINDS)) o[k] = [...new Set([...s.code.matchAll(re)].map((m) => (k === 'graphic' || k === 'card' ? '' : k + ':') + m[1]))]; o.all = Object.values(o).flat(); return o; });
const LIM = shots.length > 40 ? Math.ceil(shots.length / 12) : 2;   // how often one motif may appear: 2, or shots/12 in a video of more than 40 shots
const warn = [], count = {}; if (!shots.length) warn.push("0 shots found in src/shots.js: the lint knows shots written as { id: 'S01', ... } or mk('S01', ... ) only, so nothing was checked (this is NOT a pass)"); used.forEach((u) => u.all.forEach((m) => (count[m] = (count[m] || 0) + 1)));
used.forEach((u, i) => { if (!i) return; for (const m of u.all) if (used[i - 1].all.includes(m) && !/^(card|researcher|person:\w+)$/.test(m)) warn.push(`${shots[i - 1].id} → ${shots[i].id}: "${m}" twice in a row`); });
for (const [m, n] of Object.entries(count)) if (n > LIM && !/^(card|researcher|person:\w+)$/.test(m)) warn.push(`"${m}" is used in ${n} shots (limit ${LIM}): swap one for another icon / graphic from src/core/variety.js`);
const graphics = new Set(used.flatMap((u) => u.graphic)), newKit = [...graphics].filter((g) => !/^(dots|bar)$/.test(g)), icons = new Set(used.flatMap((u) => [...u.art, ...u.icon, ...u.icon2, ...u.prop, ...u.person, ...u.ink, ...u.pack, ...u.place]));
if (shots.length >= 8 && newKit.length < Math.ceil(shots.length / 7)) warn.push(`only ${newKit.length} motion graphic(s) from the variety kit for ${shots.length} shots: aim for at least ${Math.ceil(shots.length / 7)} different ones (lineChart, donut, network, timeline, ledger, orbit, venn, pyramid, flow, kinetic, roll)`);
if (shots.length >= 8 && icons.size < Math.ceil(shots.length / 2.5)) warn.push(`only ${icons.size} different icons / figures for ${shots.length} shots: aim for ${Math.ceil(shots.length / 2.5)}+ (art.*, ic.*, icons.*, props.*, figure / crowd)`);
if (!/makeVariety\(/.test(src)) warn.push('src/shots.js does not call makeVariety(script.seed): the backdrop, transitions and marks will be the same in every video');
if (!/backdrop\(/.test(src)) warn.push('shots use bg(t) instead of backdrop(t, light, V.profile): no texture / light-pool variety');
let seed = null; try { seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8')).seed; } catch {}
if (seed == null) warn.push('script.json has no "seed": give every new video its own number');
console.log(`${shots.length} shots · ${icons.size} icons/figures · ${graphics.size} graphics/components (${newKit.length} from the variety kit) · seed ${seed ?? '-'}`);
shots.forEach((s, i) => console.log(`  ${s.id}  ${used[i].all.join(', ') || '-'}`));
const unreliable = !shots.length || (expect != null && shots.length !== expect);
if (unreliable) warn.unshift(`THE CHECK IS NOT RELIABLE: it read ${shots.length} shot(s)` + (expect != null ? ` but ${expect} were expected (capture.mjs check lists ${expect})` : '') + ': shot ids are written in a form it does not know. This is NOT a pass.');
console.log(warn.length ? '\nWARNINGS:\n' + warn.map((w) => '  - ' + w).join('\n') : '\nVARIETY OK'); process.exit(unreliable ? 1 : 0);
