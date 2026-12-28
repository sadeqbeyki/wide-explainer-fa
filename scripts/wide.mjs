#!/usr/bin/env node
// Cross-platform command line for the skill (Windows PowerShell / macOS / Linux).
//   node wide.mjs handoff [<project>] [--note ".."]   HANDOFF.md for a new chat (progress, next step, rules, notes); handoff --dev [--run-tests] updates DEVELOPMENT.md's state
//   node wide.mjs prefer "<rule>"           record a taste / rule of the channel owner (channel/rules/preferences.md)
//   node wide.mjs test [--dev]               the skill's own tests
//   node wide.mjs thumbnail <project>        the YouTube thumbnail (1280x720) from <project>/thumb.json, in the style's fonts and colours
//   node wide.mjs run <script> [args]        run a node script of the kit by name (render_parts, snap, capture ...)
//   node wide.mjs doctor [--json]            what is installed on this computer and the exact command / link to install what is missing (run this FIRST)
//   node wide.mjs issue add "<problem>" --status "<status>" | issue list [--open]   the problem log (references/known-issues.md), written in UTF-8
//   node wide.mjs setup                      one-time setup: checks Node 22+, ffmpeg, a browser; builds the Python env; downloads the Persian timing model
//   node wide.mjs styles [--json|--check]    list the installed styles with previews (--check validates every theme: tokens + contrast)
//   node wide.mjs new <n> --style <id> [--dir D]   start a video in the chosen style (D defaults to ~/wide-explainer-videos); with several styles --style is required
//   node wide.mjs cast [<style-id>] [--out <dir>]   preview sheets of the characters and cute icons in a style (needs Chrome)
//   node wide.mjs preview <id>               render a style's real style sheet (needs Chrome)
//   node wide.mjs promote <project> <element> "<what it is for>"   save a reusable element made in a video into the shared library
//   node wide.mjs py <script.py> [args...]   run Python from the private env
//   node wide.mjs selftest [--style <id>]    prove the pipeline on this computer (estimated timing, no voice needed)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FH = process.env.WIDE_EXPLAINER_HOME || process.env.TOOLEMI_HOME || (fs.existsSync(path.join(os.homedir(), '.toolemi')) ? path.join(os.homedir(), '.toolemi') : path.join(os.homedir(), '.wide-explainer')), VENV = path.join(FH, 'venv');

const UTF = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' };   // Windows Python defaults to a legacy code page: force UTF-8 for Persian text
const run = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: 'utf8', shell: false, env: UTF, ...o });
const has = (cmd, args = ['--version']) => { try { return run(cmd, args).status === 0; } catch { return false; } };
const say = (k, v) => console.log(k.padEnd(12) + ' ' + v);
const venvPy = () => [path.join(VENV, 'Scripts', 'python.exe'), path.join(VENV, 'bin', 'python')].find((p) => fs.existsSync(p));
const findPython = () => { for (const c of [['python3.12'], ['python3.11'], ['python3.10'], ['python3'], ['python'], ['py', '-3']]) if (run(c[0], [...c.slice(1), '-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)']).status === 0) return c; return null; };

function setup() {
  let ok = true;
  const nv = parseInt(process.versions.node, 10); if (nv >= 22) say('node', `ok (v${process.versions.node})`); else { say('node', 'MISSING or too old: need Node.js 22+ (nodejs.org)'); ok = false; }
  if (has('ffmpeg', ['-version']) && has('ffprobe', ['-version'])) say('ffmpeg', 'ok'); else { say('ffmpeg', 'MISSING (Windows: winget install ffmpeg · macOS: brew install ffmpeg · Linux: sudo apt install ffmpeg)'); ok = false; }
  const ch = run(process.execPath, [path.join(SKILL, 'scripts', 'ensure_chrome.mjs')]);
  if (ch.status === 0 && ch.stdout.trim()) say('chrome', `ok (${ch.stdout.trim().split('\n').pop()})`); else { say('chrome', 'MISSING (install Google Chrome or Edge, or set CHROME=<path>)'); ok = false; }
  fs.mkdirSync(FH, { recursive: true });
  if (!venvPy()) { const py = findPython(), uv = has('uv'); if (!py && !uv) { say('python-env', 'MISSING: install Python 3.10+ (python.org) or uv'); ok = false; } else { console.log(`building the Python env in ${VENV} (a few minutes)...`); const r = uv ? run('uv', ['venv', VENV]) : run(py[0], [...py.slice(1), '-m', 'venv', VENV]); if (r.status !== 0) { say('python-env', 'could not create the environment'); ok = false; } } }
  const PY = venvPy();
  if (PY) {
    const pkgs = ['numpy', 'scipy', 'sherpa-onnx', 'pypdf'], mods = 'import numpy, scipy, sherpa_onnx, pypdf';
    if (run(PY, ['-c', mods]).status !== 0) { if (has('uv')) run('uv', ['pip', 'install', '--python', PY, '-q', ...pkgs]); else { run(PY, ['-m', 'pip', 'install', '-q', '--upgrade', 'pip']); run(PY, ['-m', 'pip', 'install', '-q', ...pkgs]); } }
    if (run(PY, ['-c', mods]).status === 0) say('python-env', `ok (${VENV})`); else { say('python-env', `BROKEN: run  ${PY} -m pip install ${pkgs.join(' ')}`); ok = false; }
    const w = run(PY, ['-c', `import sys; sys.path.insert(0, r'${path.join(SKILL, 'scripts')}'); import fa_align; fa_align._sherpa_recognizer('fa')`]);
    if (w.status === 0) say('whisper', 'ok (multilingual turbo, Persian timing)'); else { say('whisper', 'model download FAILED (github.com must be reachable; re-run)'); ok = false; }
  }
  console.log(ok ? 'All set' : 'Fix the MISSING items above, then run setup again.'); process.exit(ok ? 0 : 1);
}
const STYLES = path.join(SKILL, 'styles'), ENGINE = path.join(SKILL, 'engine');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const listStyles = () => fs.readdirSync(STYLES, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(STYLES, d.name, 'style.json'))).map((d) => ({ dir: path.join(STYLES, d.name), ...readJson(path.join(STYLES, d.name, 'style.json')) })).sort((a, b) => a.id.localeCompare(b.id));
const channel = () => { try { return readJson(path.join(SKILL, 'channel', 'channel.json')); } catch { return {}; } };

// ---- WCAG contrast of a style's theme (dark-world text, accent, paper-world colours)
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
async function checkTheme(st) {
  const errs = [], warns = [], { THEME: H } = await import(pathToFileURL(path.join(st.dir, 'theme.js')).href);
  const hex = (v) => typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v);
  const T0 = ['night', 'navy', 'slate', 'mist', 'fog', 'amber', 'amberD', 'amberDeep', 'brick', 'paper', 'ink', 'cream', 'ok', 'aqua', 'rose'];
  for (const k of T0) if (!hex(H.T?.[k])) errs.push(`T.${k} missing or not #RRGGBB`);
  for (const k of ['teal', 'plum', 'forest', 'indigo', 'rust']) if (!hex(H.TINTS?.[k])) errs.push(`TINTS.${k} missing or not #RRGGBB`);
  for (const [k, v] of Object.entries(H.light || {})) { if (!(k in (H.T || {}))) errs.push(`light.${k} is not a T token`); if (!hex(v)) errs.push(`light.${k} not #RRGGBB`); }
  for (const k of ['fog', 'mist', 'amber', 'amberD', 'aqua', 'rose', 'ok']) if (!hex(H.light?.[k])) errs.push(`light.${k} missing`);
  for (const k of ['cap', 'body', 'num', 'note', 'lat']) if (!/\{s\}/.test(H.FONT?.[k] || '')) errs.push(`FONT.${k} must contain {s}`);
  if (!Array.isArray(H.fontsToLoad) || !H.fontsToLoad.length) errs.push('fontsToLoad is empty');
  for (const k of ['nightTop', 'deep', 'lightTop', 'lightBottom', 'coverLight']) if (!hex(H.bg?.[k])) errs.push(`bg.${k} missing`);
  if (!/^\d+,\d+,\d+$/.test(H.bg?.glow || '') || !/^\d+,\d+,\d+$/.test(H.bg?.deepRGB || '') || !/^\d+,\d+,\d+$/.test(H.bg?.glassRGB || '') || !/^\d+,\d+,\d+$/.test(H.bg?.mistSoftRGB || '') || !Array.isArray(H.bg?.glowA)) errs.push('bg.glow / deepRGB / glassRGB / mistSoftRGB must be "r,g,b" and bg.glowA [night, paper]');
  if (!['magnifier', 'dot', 'bar', 'none'].includes(H.mark)) errs.push('mark must be magnifier | dot | bar | none');
  if (!H.sheet?.swatches?.length || !H.sheet?.specimens?.length) errs.push('sheet.swatches / sheet.specimens missing');
  if (!errs.length) {
    const T = H.T, B = H.bg, L = H.light, want = [['fog on night', T.fog, T.night, 12], ['caption on night', H.captionText, T.night, 12], ['mist on night', T.mist, T.night, 7], ['accent on night', T.amber, T.night, 7], ['brick on night', T.brick, T.night, 3.5], ['aqua on night', T.aqua, T.night, 7], ['rose on night', T.rose, T.night, 5],
      ...Object.entries(H.TINTS).map(([k, v]) => [`fog on tint ${k}`, T.fog, v, 9]), ['paper: fog on top', L.fog, B.lightTop, 12], ['paper: mist', L.mist, B.lightBottom, 4.5], ['paper: accent', L.amber, B.lightBottom, 4.5], ['paper: aqua', L.aqua, B.lightBottom, 4.5], ['paper: rose', L.rose, B.lightBottom, 4.5], ['ink on paper card', T.ink, T.paper, 12], [H.ink ? 'cream on accent chip' : 'ink on accent chip', H.ink ? T.cream : T.ink, T.amber, H.ink ? 4.5 : 7]];
    // ink styles put dark ink on paper: secondary inks and washes follow the normal text / graphic minimums
    if (H.ink) for (const w of want) { const low = { 'mist on night': 4.5, 'accent on night': 4.5, 'aqua on night': 3, 'rose on night': 3 }[w[0]]; if (low) w[3] = low; }
    for (const [n, a, b, m] of want) { const r = cr(a, b); if (r < m) warns.push(`contrast ${n}: ${r.toFixed(2)} < ${m}`); }
  }
  return { errs, warns };
}
async function stylesCmd(args) {
  const all = listStyles();
  if (args.includes('--json')) { console.log(JSON.stringify(all.map((s) => ({ id: s.id, name: s.name, name_fa: s.name_fa, tagline_fa: s.tagline_fa, description: s.description, best_for: s.best_for, accent: s.accent, preview: path.join(s.dir, s.preview), rendered_preview: s.rendered_preview })), null, 2)); return; }
  if (args.includes('--check')) { let bad = 0; for (const s of all) { const { errs, warns } = await checkTheme(s); say(s.id, errs.length ? 'INVALID' : warns.length ? 'ok with warnings' : 'ok'); errs.forEach((e) => console.log('   ERROR ' + e)); warns.forEach((w) => console.log('   WARN  ' + w)); bad += errs.length; } process.exit(bad ? 1 : 0); }
  console.log(`${all.length} style(s) installed. Use one with:  node wide.mjs new <name> --style <id>\n`);
  for (const s of all) { console.log(`${s.id}  —  ${s.name} (${s.name_fa})  accent ${s.accent}`); console.log(`   ${s.tagline_fa} · best for: ${(s.best_for || []).join(', ')}`); console.log(`   preview: ${path.join(s.dir, s.preview)}${s.rendered_preview ? '' : '  (palette card; make a rendered one with: node wide.mjs preview ' + s.id + ')'}\n`); }
}
function newVideo(args) {
  const [name] = args; if (!name || name.startsWith('--')) { console.error('usage: new <n> --style <id> [--dir <parent>]'); process.exit(2); }
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
  const all = listStyles(); let sid = opt('--style');
  if (!sid) { if (all.length === 1) sid = all[0].id; else { console.error(`Choose a style first (ask the person, show the previews):\n  ${all.map((s) => s.id).join('\n  ')}\nthen run again with  --style <id>   (node wide.mjs styles  lists them with previews)`); process.exit(3); } }
  const st = all.find((s) => s.id === sid); if (!st) { console.error(`unknown style "${sid}". Installed: ${all.map((s) => s.id).join(', ')}`); process.exit(2); }
  const parent = opt('--dir') ? path.resolve(opt('--dir')) : path.join(os.homedir(), 'wide-explainer-videos'), dst = path.join(parent, name);
  if (fs.existsSync(dst)) { console.error(`${dst} already exists: pick another name`); process.exit(2); }
  fs.mkdirSync(parent, { recursive: true }); fs.cpSync(ENGINE, dst, { recursive: true, filter: (p) => !/[\\/](renders|review|node_modules)([\\/]|$)/.test(p) });
  for (const d of ['renders', 'review']) fs.mkdirSync(path.join(dst, d), { recursive: true });
  for (const f of ['data/narration.wav', 'data/mix.wav', 'data/lines.json', 'data/words.json', 'data/cues.json']) fs.rmSync(path.join(dst, f), { force: true });
  fs.copyFileSync(path.join(st.dir, 'theme.js'), path.join(dst, 'src', 'theme.js'));              // the style: tokens
  if (fs.existsSync(path.join(st.dir, 'overrides'))) fs.cpSync(path.join(st.dir, 'overrides'), dst, { recursive: true, force: true }); // optional: extra fonts, files
  const man = { ...st }; delete man.dir; fs.writeFileSync(path.join(dst, 'style.json'), JSON.stringify(man, null, 2));
  const ch = channel(), sj = path.join(dst, 'script.json'), sc = readJson(sj);                      // the channel's brand and call to action
  if (ch.brand) sc.brand = ch.brand; if (ch.cta) sc.cta = ch.cta; if (ch.ending) sc.ending = ch.ending; fs.writeFileSync(sj, JSON.stringify(sc, null, 2));
  writeWrappers(dst);
  console.log(dst); console.log(`style: ${st.name} (${st.id})${ch.configured ? '' : '   NOTE: the channel is not configured yet (channel/channel.json): ask the person for the channel name first'}`);
  console.log(`Read ${path.join(st.dir, 'STYLE.md')} and ${path.join(SKILL, 'references', 'style-common.md')}, then rewrite script.json + src/shots.js`);
}
function selftest(args = []) {
  const all = listStyles(), i = args.indexOf('--style'), sid = i >= 0 ? args[i + 1] : (all.find((s) => s.id === 'toolemi-wide') || all[0]).id;
  const T = path.join(os.tmpdir(), 'wide-selftest'); fs.rmSync(T, { recursive: true, force: true }); const P = path.join(T, 'v'); fs.mkdirSync(T, { recursive: true });
  const steps = [['new', () => run(process.execPath, [fileURLToPath(import.meta.url), 'new', 'v', '--style', sid, '--dir', T])], ['estimate', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/estimate.py'), P])], ['check', () => { const r = run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'check'], { cwd: P }); return { status: /CHECK OK/.test(r.stdout) ? 0 : 1, stderr: r.stdout.slice(-400) }; }],
    ['cues', () => run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'cues'], { cwd: P })], ['mix', () => run(venvPy() || findPython()[0], [path.join(P, 'tools/mix.py'), P])], ['sources', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/sources.py'), 'check', P])], ['subtitles', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/srt.py'), P])],
    ['draft clip', () => run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'video', 'renders/t.mp4', '2', '4', '--draft'], { cwd: P })]];
  say('style', sid);
  for (const [n, f] of steps) { const r = f(); if (r.status !== 0) { say(n, 'FAILED ' + (r.stderr || '').slice(0, 300)); console.log('SELFTEST FAILED'); process.exit(1); } say(n, 'ok'); }
  console.log('SELFTEST PASSED');
}
function preview([sid]) {   // render a style's real style sheet (needs Chrome): saves styles/<id>/style-sheet.png and marks the preview as rendered
  const st = listStyles().find((s) => s.id === sid); if (!st) { console.error('usage: preview <style-id>  (see: node wide.mjs styles)'); process.exit(2); }
  const T = path.join(os.tmpdir(), 'wide-preview'); fs.rmSync(T, { recursive: true, force: true });
  let r = run(process.execPath, [fileURLToPath(import.meta.url), 'new', 'p', '--style', sid, '--dir', T]); if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
  const out = path.join(st.dir, 'style-sheet.png'); r = run(process.execPath, [path.join(T, 'p', 'tools', 'snap.mjs'), 'sheet.html', out], { cwd: path.join(T, 'p') });
  if (r.status !== 0 || !fs.existsSync(out)) { console.error('could not render (is Chrome installed? run: node wide.mjs setup)\n' + (r.stderr || r.stdout)); process.exit(1); }
  const mf = path.join(st.dir, 'style.json'), m = readJson(mf); m.preview = 'style-sheet.png'; m.rendered_preview = true; fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n'); console.log('saved ' + out);
}
function castSheets(args = []) {   // the characters / icons of the kit drawn in a style: people, faces, icons, props, and the paper world
  const i = args.indexOf('--out'), out = path.resolve(i >= 0 ? args[i + 1] : 'cast-preview'), sid = args[0] && !args[0].startsWith('--') ? args[0] : 'toolemi-wide';
  if (!listStyles().some((s) => s.id === sid)) { console.error('usage: cast [<style-id>] [--out <dir>]  (see: node wide.mjs styles)'); process.exit(2); }
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'wide-cast-'));
  let r = run(process.execPath, [fileURLToPath(import.meta.url), 'new', 'p', '--style', sid, '--dir', T]); if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
  const ink = /\bink:\s*true/.test(fs.readFileSync(path.join(SKILL, 'styles', sid, 'theme.js'), 'utf8')), page = ink ? 'sheet-ink.html' : 'sheet-cast.html';
  for (const [name, query] of ink ? ['people', 'nature', 'philosophy', 'psychology', 'sociology', 'politics', 'pack-philosophy', 'pack-psychology', 'pack-sociology', 'pack-politics', 'pack-biology', 'pack-video', 'places'].map((n) => [n, n]) : [['people', 'people'], ['faces', 'faces'], ['icons', 'icons'], ['props', 'props'], ['paper', 'people&light=1']]) {
    const file = path.join(out, `cast-${sid}-${name}.png`); r = run(process.execPath, [path.join(T, 'p', 'tools', 'snap.mjs'), `${page}?sheet=${query}`, file], { cwd: path.join(T, 'p') });
    if (r.status !== 0 || !fs.existsSync(file)) { console.error('could not render (is Chrome installed? run: node wide.mjs doctor)\n' + (r.stderr || r.stdout)); process.exit(1); } console.log('saved ' + file);
  }
  fs.rmSync(T, { recursive: true, force: true });
}
function promote([proj, name, ...desc]) {
  if (!proj || !name) { console.error('usage: promote <project> <element> "<what it is for>"'); process.exit(2); }
  const src = path.join(path.resolve(proj), 'src', 'library', name + '.js'), dstDir = path.join(ENGINE, 'src', 'library');
  if (!fs.existsSync(src)) { console.error('not found: ' + src); process.exit(2); }
  fs.copyFileSync(src, path.join(dstDir, name + '.js'));
  const mod = fs.readFileSync(src, 'utf8'), args = (mod.match(/args:\s*'([^']*)'/) || [])[1] || '';
  const lib = path.join(SKILL, 'references', 'library.md'); let t = fs.readFileSync(lib, 'utf8').replace(/\| _\(none yet\)_[^\n]*\n/, '');
  fs.writeFileSync(lib, t.trimEnd() + `\n| ${name} | src/library/${name}.js | ${desc.join(' ')} | ${args} | ${new Date().toISOString().slice(0, 10)} |\n`);
  console.log(`saved ${name} into the shared element library (every style) and listed it in references/library.md`);
}

// ---- doctor: what is installed, and exactly how to install what is missing, for this operating system
const OSK = process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'mac' : 'linux';
const REQS = [
  { id: 'node', name: 'Node.js 22 or newer', required: true, check: () => (parseInt(process.versions.node, 10) >= 22 ? `v${process.versions.node}` : null), link: 'https://nodejs.org/en/download', install: { windows: 'winget install -e --id OpenJS.NodeJS.LTS', mac: 'brew install node', linux: "install the LTS from https://nodejs.org/en/download (a Node 22+ package of your distribution also works)" } },
  { id: 'ffmpeg', name: 'ffmpeg and ffprobe', required: true, check: () => (has('ffmpeg', ['-version']) && has('ffprobe', ['-version']) ? 'ok' : null), link: 'https://ffmpeg.org/download.html', install: { windows: 'winget install -e --id Gyan.FFmpeg', mac: 'brew install ffmpeg', linux: 'sudo apt install ffmpeg' } },
  { id: 'chrome', name: 'Google Chrome or Microsoft Edge', required: true, check: () => { const r = run(process.execPath, [path.join(SKILL, 'scripts', 'ensure_chrome.mjs')]); return r.status === 0 && r.stdout.trim() ? r.stdout.trim().split('\n').pop() : null; }, link: 'https://www.google.com/chrome/', install: { windows: 'winget install -e --id Google.Chrome', mac: 'brew install --cask google-chrome', linux: 'sudo apt install chromium   (or install Google Chrome from the link)' } },
  { id: 'python', name: 'Python 3.10 or newer', required: true, check: () => { const q = findPython(); return q ? q.join(' ') : null; }, link: 'https://www.python.org/downloads/', install: { windows: 'winget install -e --id Python.Python.3.12', mac: 'brew install python@3.12', linux: 'sudo apt install python3 python3-venv python3-pip' } },
  { id: 'git', name: 'Git (only needed to publish the skill or your projects)', required: false, check: () => (has('git') ? 'ok' : null), link: 'https://git-scm.com/downloads', install: { windows: 'winget install -e --id Git.Git', mac: 'brew install git', linux: 'sudo apt install git' } },
];
function doctor(args) {
  const rows = REQS.map((r) => { const v = r.check(); return { id: r.id, name: r.name, required: r.required, ok: !!v, detail: v || '', install: r.install[OSK], link: r.link }; });
  if (args.includes('--json')) { console.log(JSON.stringify({ os: OSK, items: rows }, null, 2)); process.exit(rows.some((r) => r.required && !r.ok) ? 1 : 0); }
  console.log(`Computer: ${OSK}${OSK === 'windows' ? ' (run these commands in PowerShell)' : ''}\n`);
  for (const r of rows) say(r.id, r.ok ? `ok  ${r.detail}` : (r.required ? 'MISSING' : 'missing (optional)') + `   ${r.name}`);
  const miss = rows.filter((r) => !r.ok);
  if (miss.length) {
    console.log(`\nInstall what is missing${OSK === 'windows' ? ' (copy each line into PowerShell; needs winget, which comes with Windows 10/11)' : ''}:`);
    for (const r of miss) console.log(`  ${r.install}\n      or download: ${r.link}`);
    console.log(`\nThen CLOSE this window and open a NEW one (so the new programs are found), and run:  node scripts/wide.mjs doctor`);
  } else console.log('\nEverything needed is installed. Next:  node scripts/wide.mjs setup   (builds the Python env, downloads the timing model)');
  process.exit(rows.some((r) => r.required && !r.ok) ? 1 : 0);
}

// Persian text must not be typed inside a shell command (some shells garble it): `--from <utf-8 file>` reads it from a file instead.
function fromFile(f) { if (!f || !fs.existsSync(f)) { console.error('--from: file not found: ' + f); process.exit(2); } return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim(); }
// ---- issue log: one place for every problem met, written in UTF-8 (a PowerShell redirect would write the wrong encoding).
// references/known-issues.md has two tables: «## Open» (| # | item | status |) and «## Fixed / built» (| # | item | version |).
function issue([sub, ...a]) {
  const main = path.join(SKILL, 'references', 'known-issues.md'); let file = main, local = false;
  try { fs.accessSync(main, fs.constants.W_OK); } catch { file = path.resolve('known-issues-local.md'); local = true; }
  const ROW = /^\| ([A-Za-z]?\d+) \|/, ver = (() => { try { return readJson(path.join(SKILL, 'skill.config.json')).version; } catch { return ''; } })();
  const load = (f) => { const t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : []; const o = t.findIndex((l) => /^## Open/.test(l)), x = t.findIndex((l) => /^## Fixed/.test(l)); return { t, o, x }; };
  const rowsOf = (d, from, to) => d.t.map((l, i) => [l, i]).filter(([l, i]) => ROW.test(l) && i > from && i < to);
  const flag = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const pos = a.filter((x, i) => a[i - 1] !== '--status' && a[i - 1] !== '--from' && !x.startsWith('--'));
  if (a.includes('--from')) pos.splice(sub === 'close' ? 1 : 0, 0, fromFile(flag('--from')));
  const clean = (x) => String(x).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/'), today = new Date().toISOString().slice(0, 10);
  const d = load(main), d2 = local ? load(file) : d;
  if (sub === 'list') {
    const all = (dd) => (dd.o < 0 ? rowsOf(dd, -1, 1e9) : a.includes('--open') ? rowsOf(dd, dd.o, dd.x < 0 ? 1e9 : dd.x) : rowsOf(dd, -1, 1e9));
    for (const [l] of [...all(d), ...(local ? all(d2) : [])]) console.log(l.length > 240 ? l.slice(0, 237) + '...' : l); return;
  }
  if (!['add', 'close'].includes(sub)) { console.error('usage:\n  issue add "<what went wrong, how it showed, what was tried>" --status "open: … | fixed: … | worked around: …"\n  issue close <number> --status "fixed: what was done"\n  issue list [--open]'); process.exit(2); }
  if (!fs.existsSync(file)) fs.writeFileSync(file, '# Known issues (local)\n\n## Open\n\n| # | item | status |\n|---|---|---|\n\n## Fixed / built (history)\n\n| # | item | version |\n|---|---|---|\n');
  const dd = load(file), nums = [...rowsOf(d, -1, 1e9), ...rowsOf(dd, -1, 1e9)].map(([l]) => parseInt(l.match(ROW)[1].replace(/\D/g, ''), 10));
  const status = flag('--status') || (sub === 'add' ? 'open' : 'fixed');
  const lastRow = (from, to) => { const r = rowsOf(dd, from, to); return r.length ? r[r.length - 1][1] : -1; };
  const insertAfter = (i, row) => { dd.t.splice(i + 1, 0, row); };
  let msg;
  if (sub === 'add') {
    const text = pos[0]; if (!text) { console.error('write the problem as the first argument'); process.exit(2); }
    const n = (local ? 'L' : '') + (Math.max(0, ...nums) + 1), isOpen = /^\s*(open|partly)/i.test(status);
    if (isOpen) { const li = lastRow(dd.o, dd.x < 0 ? 1e9 : dd.x); insertAfter(li < 0 ? dd.o + 2 : li, `| ${n} | ${clean(text)} | **${clean(status)}** (${today}) |`); }
    else { const li = lastRow(dd.x, 1e9); insertAfter(li < 0 ? dd.x + 2 : li, `| ${n} | ${clean(text)} — **${clean(status)}** | ${ver} |`); }
    msg = `logged as ${n} (${isOpen ? 'open' : 'fixed'})`;
  } else {
    const num = pos[0]; const hit = rowsOf(dd, dd.o, dd.x < 0 ? 1e9 : dd.x).find(([l]) => l.match(ROW)[1] === String(num)); if (!hit) { console.error(`no open issue ${num}`); process.exit(2); }
    const cells = hit[0].split(' | '), item = cells[1]; dd.t.splice(hit[1], 1);
    const li = lastRow(dd.x, 1e9); insertAfter(li < 0 ? dd.x + 2 : li, `| ${num} | ${item} — **${clean(status)}** | ${ver} |`); msg = `issue ${num} moved to Fixed`;
  }
  fs.writeFileSync(file, dd.t.join('\n').replace(/\s*$/, '\n'), 'utf8'); console.log(`${msg} in ${file}${local ? '\nNOTE: the skill folder is read-only here, so the entry went to this local file: give it to the skill owner to merge into references/known-issues.md' : ''}`);
}


// ---- handoff: everything a NEW chat needs to continue (a video, or the development of the skill itself). Written in UTF-8, the person's own notes are kept between regenerations.
const NOTES_B = '<!-- NOTES:BEGIN -->', NOTES_E = '<!-- NOTES:END -->';
const keepNotes = (old, add) => { const m = old && old.includes(NOTES_B) && old.includes(NOTES_E) ? old.slice(old.indexOf(NOTES_B) + NOTES_B.length, old.indexOf(NOTES_E)).trim() : ''; return [m, add ? `- ${new Date().toISOString().slice(0, 10)}: ${add}` : ''].filter(Boolean).join('\n') || '- (nothing yet: use `handoff --note "..."`)'; };
const probeSec = (f) => { const r = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]); return r.status === 0 ? parseFloat(r.stdout) : null; };
const cfgVersion = () => { try { return readJson(path.join(SKILL, 'skill.config.json')).version; } catch { return '?'; } };
function handoff(args) {
  const noteI = args.indexOf('--note'), fileI = args.indexOf('--note-file'), note = fileI >= 0 ? fromFile(args[fileI + 1]).replace(/\s*\n\s*/g, ' ') : noteI >= 0 ? args[noteI + 1] : '';
  if (args.includes('--dev')) return devHandoff(note, args.includes('--run-tests'));
  const proj = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.'), f = (x) => path.join(proj, x), has = (x) => fs.existsSync(f(x)), J = (x) => { try { return readJson(f(x)); } catch { return null; } };
  if (!has('script.json') || !has('style.json')) { console.error('this is not a video project folder (no script.json / style.json). For the skill itself:  node scripts/wide.mjs handoff --dev'); process.exit(2); }
  const sc = J('script.json'), man = J('style.json'), ch = channel(), L = sc.lines || [], words = L.filter((l) => !l.silent).reduce((a, l) => a + l.text.split(/\s+/).filter(Boolean).length, 0);
  const so = (J('sources.json') || {}).sources || [], real = so.filter((x) => !x.demo), manual = real.filter((x) => x.manual).length, auto = real.filter((x) => !x.manual && x.auto && x.auto.ok).length, todo = real.length - manual - auto;
  const lines = J('data/lines.json'), parts = has('renders/parts') ? fs.readdirSync(f('renders/parts')).filter((x) => /\.mp4$/.test(x) && !/\.v\.mp4$/.test(x)) : [], rend = has('renders') ? fs.readdirSync(f('renders')) : [];
  const finals = rend.filter((x) => /\.mp4$/.test(x)), shotsTxt = has('src/shots.js') ? fs.readFileSync(f('src/shots.js'), 'utf8') : '', nShots = new Set([...shotsTxt.matchAll(/['"](S\d{2,3})['"]/g)].map((m) => m[1])).size;
  const demo = /نمونه‌ی نمایشی/.test(sc.title || '') || (so.length && so.every((x) => x.demo));
  const steps = [
    ['Script written (not the demo)', !demo && L.length > 14, `${L.length} lines, ${words} spoken words, ${(sc.chapters || []).length} chapters`],
    ['Sources confirmed', real.length > 0 && todo === 0, `${real.length} sources: ${auto} verified by the machine, ${manual} by hand, ${todo} still unconfirmed` + (todo ? '  -> `py sources handoff .`' : '')],
    ['Line ids (stable references)', L.length > 0 && L.every((l) => l.id), `${L.filter((l) => l.id).length}/${L.length} lines have an id`],
    ['Shots written (src/shots.js)', nShots > 14 && !/نمونه‌ی نمایشی/.test(shotsTxt), `${nShots} shots`],
    ['Recording pack handed out', has('renders/recording/recording-script.html'), 'renders/recording/recording-script.html'],
    ['Voice recorded and aligned', !!lines && lines.estimated === false, lines ? (lines.estimated ? 'timing is still ESTIMATED (no recording aligned yet)' : 'timing from the recording') : 'no data/lines.json'],
    ['Parts rendered', parts.length > 0, `${parts.length} part file(s)`],
    ['Final video', finals.some((x) => !/_draft|^t\./.test(x)), finals.map((x) => { const d = probeSec(f('renders/' + x)); return `${x}${d ? ` (${d.toFixed(0)} s)` : ''}`; }).join(', ') || 'none'],
    ['Subtitles', has('renders/subs/fa.srt'), 'renders/subs/fa.srt, fa.vtt'],
    ['Thumbnail', has('renders/thumbnail.png'), has('renders/thumbnail.png') ? 'renders/thumbnail.png' : 'thumb.json + assets/thumb-art.png -> `thumbnail`'],
  ];
  const nextI = steps.findIndex((x) => !x[1]), win = process.platform === 'win32', w = win ? '.\\wide.cmd' : './wide.sh';
  const NEXT = ['write script.json (SKILL.md stage 1-3)', `\`${w} py sources verify .\` then \`${w} py sources handoff .\``, `\`${w} py line_ids .\``, 'write src/shots.js, then check (see below)', `\`${w} py recording_sheet .\` and give the HTML to the person`, `\`${w} py words .\` --audio <the recording>` , `\`${w} run render_parts . renders/final.mp4 --jobs 3\``, `\`${w} run render_parts . renders/final.mp4 --jobs 3\``, `\`${w} py srt .\``, `\`${w} thumb-prompt .\` then \`${w} thumbnail .\``];
  let prefs = ''; try { prefs = fs.readFileSync(path.join(SKILL, 'channel', 'rules', 'preferences.md'), 'utf8').split('\n').filter((l) => /^- /.test(l)).join('\n'); } catch {}
  let localIssues = ''; try { localIssues = fs.readFileSync(f('known-issues-local.md'), 'utf8').split('\n').filter((l) => /^\| L?\d+ \|/.test(l)).join('\n'); } catch {}
  const out = `# Hand-off: ${sc.title || path.basename(proj)}

_Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node scripts/wide.mjs handoff\`. Re-run it before every new chat: the notes below are kept, everything else is rewritten from the files._

## Where things are
- Project folder: \`${proj}\`
- Skill folder: \`${SKILL}\` (version ${cfgVersion()}); style: **${man.name}** (\`${man.id}\`); channel: ${ch.brand ? '**' + ch.brand + '**' : '_not configured_'}${ch.configured ? '' : ' (channel/channel.json is not filled in yet)'}
- Commands from the project folder: \`${w} <command>\` (see SKILL.md and \`references/requirements.md\`)

## Progress
${steps.map(([n, done, d], i) => `- [${done ? 'x' : ' '}] ${n}: ${d}${i === nextI ? '   **<- you are here**' : ''}`).join('\n')}

## Next step
${nextI < 0 ? 'Everything is done: publish (the delivery package: titles, description, pinned comment).' : NEXT[nextI]}
Before rendering: \`node tools/capture.mjs check\` (also checks that no text leaves the picture), \`node tools/capture.mjs purity\`, \`node tools/variety_lint.mjs --expect ${nShots || 'N'}\`.

## The owner's rules (channel/rules/preferences.md)
${prefs || '_none recorded yet: when the person states a taste or a rule, record it at once with `node scripts/wide.mjs prefer "<rule>"`_'}
Script rules: \`channel/rules/script-rules.md\`.

## Problems met in this project
${localIssues || '_none in known-issues-local.md_'}
Open problems of the skill itself: \`node scripts/wide.mjs issue list --open\`.

## Notes (kept between regenerations)
${NOTES_B}
${keepNotes(has('HANDOFF.md') ? fs.readFileSync(f('HANDOFF.md'), 'utf8') : '', note)}
${NOTES_E}

## How to continue in a new chat
1. Upload the skill folder (zip) and this project's \`HANDOFF.md\`, \`script.json\`, \`sources.json\` and \`src/shots.js\` (the audio is not needed to continue the script or the shots).
2. Say: «continue from HANDOFF.md». Claude reads SKILL.md, the rules above and the progress list, and starts at «you are here».
`;
  fs.writeFileSync(f('HANDOFF.md'), out, 'utf8'); console.log(f('HANDOFF.md') + `\nnext: ${nextI < 0 ? 'publish' : steps[nextI][0]}`);
}
function devHandoff(note, runTests) {
  const dev = path.join(SKILL, 'DEVELOPMENT.md'); if (!fs.existsSync(dev)) { console.error('DEVELOPMENT.md is missing'); process.exit(2); }
  const old = fs.readFileSync(dev, 'utf8'), git = (a) => { const r = run('git', ['-C', SKILL, ...a]); return r.status === 0 ? r.stdout.trim() : ''; };
  const iss = (() => { try { const t = fs.readFileSync(path.join(SKILL, 'references', 'known-issues.md'), 'utf8').split('\n'), o = t.findIndex((l) => /^## Open/.test(l)), x = t.findIndex((l) => /^## Fixed/.test(l)); return t.slice(o + 1, x < 0 ? undefined : x).filter((l) => /^\| \d+ \|/.test(l)).map((l) => { const c = l.split(' | '); return `- #${c[0].replace(/\D/g, '')} ${c[1].replace(/\*\*/g, '').slice(0, 110)}`; }); } catch { return []; } })();
  const ch = (() => { const t = fs.readFileSync(path.join(SKILL, 'CHANGELOG.md'), 'utf8'), i = t.indexOf('\n## '), j = t.indexOf('\n## ', i + 1); return t.slice(i + 1, j < 0 ? undefined : j).trim(); })();
  let tests = '_not run (use `handoff --dev --run-tests`)_'; if (runTests) { const r = run(process.execPath, [path.join(SKILL, 'tests', 'run.mjs')]); tests = /TESTS PASSED/.test(r.stdout) ? 'TESTS PASSED (default suites)' : 'TESTS FAILED: run `node scripts/wide.mjs test` and read the output'; }
  const m = old.match(/<!-- SESSIONS:BEGIN -->([\s\S]*?)<!-- SESSIONS:END -->/), sessions = [m ? m[1].trim() : '', note ? `- ${new Date().toISOString().slice(0, 10)}: ${note}` : ''].filter(Boolean).join('\n');
  const state = `${'<!-- STATE:BEGIN -->'}
_Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node scripts/wide.mjs handoff --dev\`._
- Version: **${cfgVersion()}**${git(['rev-parse', '--short', 'HEAD']) ? `; git HEAD ${git(['rev-parse', '--short', 'HEAD'])}, ${git(['status', '--porcelain']).split('\n').filter(Boolean).length} uncommitted file(s)` : ' (no git repository here)'}
- Styles: ${listStyles().map((x) => x.id).join(', ')}
- Tests: ${tests}
- Open issues (${iss.length}):
${iss.join('\n') || '_none_'}

Latest CHANGELOG entry:
${ch}
${'<!-- STATE:END -->'}`;
  let out = old.replace(/<!-- STATE:BEGIN -->[\s\S]*?<!-- STATE:END -->/, state).replace(/<!-- SESSIONS:BEGIN -->[\s\S]*?<!-- SESSIONS:END -->/, `<!-- SESSIONS:BEGIN -->\n${sessions || '- (none yet)'}\n<!-- SESSIONS:END -->`);
  fs.writeFileSync(dev, out, 'utf8'); console.log('updated ' + dev + `  (version ${cfgVersion()}, ${iss.length} open issues)`);
}
function prefer(args) {   // record a taste / rule of the person at once, so every later chat knows it
  const fi = args.indexOf('--from'), rule = fi >= 0 ? fromFile(args[fi + 1]) : args.filter((x) => !x.startsWith('--')).join(' ').trim(); if (!rule) { console.error('usage: prefer "<the rule or taste the person stated>"'); process.exit(2); }
  const f = path.join(SKILL, 'channel', 'rules', 'preferences.md'); let w = f; try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.accessSync(path.dirname(f), fs.constants.W_OK); } catch { w = path.resolve('preferences-local.md'); }
  if (!fs.existsSync(w)) fs.writeFileSync(w, '# The channel owner\'s rules and tastes\nOne line each, newest last. Claude reads this before writing anything and records every new rule at once (`node scripts/wide.mjs prefer "..."`).\n\n');
  fs.writeFileSync(w, fs.readFileSync(w, 'utf8').replace(/\s*$/, '\n') + `- ${rule.replace(/\s*\n\s*/g, ' ')}  (${new Date().toISOString().slice(0, 10)})\n`, 'utf8'); console.log('recorded in ' + w);
}

// ---- wrappers written into every new project: .\wide.cmd or .\wide.ps1 or ./wide.sh runs this skill's command line from the project folder
function writeWrappers(dst) {
  const S = SKILL;
  fs.writeFileSync(path.join(dst, 'wide.cmd'), `@echo off\r\nrem Runs the wide-explainer skill's command line from this project folder:  .\\wide.cmd <command> ...   (works even when PowerShell scripts are blocked)\r\nset "SKILL=%WIDE_SKILL%"\r\nif "%SKILL%"=="" set "SKILL=${S}"\r\nif not exist "%SKILL%\\scripts\\wide.mjs" (echo The skill folder was not found: %SKILL% & echo In PowerShell:  $env:WIDE_SKILL = 'C:\\path\\to\\wide-explainer-fa' & echo In cmd:         set WIDE_SKILL=C:\\path\\to\\wide-explainer-fa & exit /b 1)\r\nwhere node >nul 2>nul || (echo Node.js was not found. Install it:  winget install -e --id OpenJS.NodeJS.LTS  then open a NEW terminal & exit /b 1)\r\nnode "%SKILL%\\scripts\\wide.mjs" %*\r\nexit /b %ERRORLEVEL%\r\n`);
  // long jobs (words, check, render, mix) on a shell that stops a command after about 60 s: run in the background, read review\\job.log
  fs.writeFileSync(path.join(dst, 'run-job.cmd'), ['@echo off',
    'rem Runs one long wide.cmd command in the background and logs it to review\\job.log (errors: review\\job.log.err).',
    'rem Start it from PowerShell, in this folder:',
    "rem   $p = Start-Process cmd.exe -ArgumentList '/c run-job.cmd py words . --audio rec.m4a' -WorkingDirectory . -WindowStyle Hidden -PassThru; $p.PriorityClass = 'BelowNormal'",
    'rem Then read:  Get-Content review\\job.log -Tail 5 -Encoding UTF8   (finished when the last line starts with FINISHED; exit=0 means success)',
    'cd /d "%~dp0"', 'if not exist review mkdir review', 'echo STARTED %date% %time% > review\\job.log',
    'call wide.cmd %* >> review\\job.log 2> review\\job.log.err', 'echo FINISHED exit=%errorlevel% %date% %time% >> review\\job.log', ''].join('\r\n'));
  fs.writeFileSync(path.join(dst, 'wide.ps1'), `# Runs the wide-explainer skill's command line from this project folder:  .\\wide.ps1 <command> ...\n# If PowerShell says scripts are disabled, use  .\\wide.cmd  instead, or run once:  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\n$skill = $env:WIDE_SKILL; if (-not $skill) { $skill = '${S.replace(/'/g, "''")}' }\n$cli = Join-Path $skill 'scripts/wide.mjs'\nif (-not (Test-Path $cli)) { Write-Host "The skill folder was not found: $skill" -ForegroundColor Red; Write-Host 'Set it with:  $env:WIDE_SKILL = "C:\\path\\to\\wide-explainer-fa"'; exit 1 }\nif (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Node.js was not found. Install it:  winget install -e --id OpenJS.NodeJS.LTS  then open a NEW PowerShell window' -ForegroundColor Red; exit 1 }\n& node $cli @args\nexit $LASTEXITCODE\n`);
  fs.writeFileSync(path.join(dst, 'wide.sh'), `#!/usr/bin/env sh\n# Runs the wide-explainer skill's command line from this project folder:  ./wide.sh <command> ...\nSKILL="\${WIDE_SKILL:-${S.replace(/"/g, '\\"')}}"\n[ -f "$SKILL/scripts/wide.mjs" ] || { echo "The skill folder was not found: $SKILL (set WIDE_SKILL=/path/to/wide-explainer-fa)"; exit 1; }\ncommand -v node >/dev/null 2>&1 || { echo "Node.js was not found: https://nodejs.org/en/download"; exit 1; }\nexec node "$SKILL/scripts/wide.mjs" "$@"\n`, { mode: 0o755 });
}
// ---- a ready prompt for the image model: the picture of the thumbnail, WITHOUT any text, in the style's palette
async function thumbPrompt(args) {
  const proj = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.'), i = args.indexOf('--subject'), subject = i >= 0 ? args[i + 1] : '<one sentence: what the video is about and the one thing the picture must show>';
  let man = {}; try { man = readJson(path.join(proj, 'style.json')); } catch { console.error('run this on a project folder (it has style.json)'); process.exit(2); }
  const { THEME: H } = await import(pathToFileURL(path.join(proj, 'src', 'theme.js')).href), T = H.T;
  let side = false; try { side = readJson(path.join(proj, 'thumb.json')).layout === 'side'; } catch {}
  console.log(`Image prompt (paste into the image model; the title is added afterwards by the kit, so the picture must contain NO text):\n
${side ? 'Vertical image, ratio 4:5.' : '16:9 horizontal image, 1792x1024 or larger.'} Subject: ${subject}.
Style: clean editorial illustration, flat shapes with soft light, strong silhouette, one clear focal subject, high contrast so it still reads at 200 px wide.
Palette: a deep ${man.name || 'dark'} background (${T.night}, ${T.navy}), light details (${T.fog}), exactly ONE accent colour ${T.amber} used sparingly; avoid other bright colours.
${side ? 'Composition: one subject in the central 80% of the picture, calm edges (the title stands beside the picture, not on it).' : "Composition: keep the TOP 40% of the picture calm and darker (the title goes there), keep the BOTTOM-RIGHT corner empty (YouTube's duration badge covers it), put the subject slightly left of centre."}
NO text, NO letters, NO numbers, NO logos, NO watermarks anywhere in the picture. No real, identifiable person's face, except my own when I attach my own photo as the reference; describe any other figure as an imaginary type (e.g. an elderly psychotherapist).

Then: save it as assets/thumb-art.png, set "art" in thumb.json, and run:  node scripts/wide.mjs thumbnail ${proj}`);
}
// inside a video project, its own tools/ win: capture.mjs and variety_lint.mjs work on the folder they sit in, so the kit's copy would check the demo instead
const inProject = (sc, ext) => (sc && fs.existsSync('script.json') && fs.existsSync('tools') ? [path.resolve('tools', sc), path.resolve('tools', sc + ext)] : []);
const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'setup') setup(); else if (cmd === 'new') newVideo(rest); else if (cmd === 'styles') await stylesCmd(rest); else if (cmd === 'preview') preview(rest); else if (cmd === 'selftest') selftest(rest); else if (cmd === 'promote') promote(rest); else if (cmd === 'cast') castSheets(rest); else if (cmd === 'handoff') handoff(rest); else if (cmd === 'prefer') prefer(rest); else if (cmd === 'test') { const r = spawnSync(process.execPath, [path.join(SKILL, 'tests', 'run.mjs'), ...rest], { stdio: 'inherit' }); process.exit(r.status ?? 1); }
else if (cmd === 'thumb-prompt') thumbPrompt(rest); else if (cmd === 'thumbnail') { const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'thumbnail.mjs'), ...rest], { stdio: 'inherit' }); process.exit(r.status ?? 1); }
else if (cmd === 'run') {   // run a node script of the kit by name:  run render_parts <project> out.mp4 ...   (scripts/ and engine/tools/)
  const [sc, ...ar] = rest, f = [sc, ...inProject(sc, '.mjs'), path.join(SKILL, 'scripts', sc), path.join(SKILL, 'scripts', sc + '.mjs'), path.join(ENGINE, 'tools', sc), path.join(ENGINE, 'tools', sc + '.mjs')].find((q) => q && fs.existsSync(q) && fs.statSync(q).isFile());
  if (!f) { console.error('no such script: ' + sc); process.exit(2); } const r = spawnSync(process.execPath, [f, ...ar], { stdio: 'inherit' }); process.exit(r.status ?? 1); }
else if (cmd === 'doctor') doctor(rest); else if (cmd === 'issue') issue(rest);
else if (cmd === 'py') {   // the script may be given as a path, or by name: `py sources check .` finds scripts/sources.py (also engine/tools)
  const [sc, ...ar] = rest, cand = sc && !sc.startsWith('-') ? [sc, ...inProject(sc, '.py'), path.join(SKILL, 'scripts', sc), path.join(SKILL, 'scripts', sc + '.py'), path.join(ENGINE, 'tools', sc), path.join(ENGINE, 'tools', sc + '.py')] : [];
  const f = cand.find((q) => fs.existsSync(q) && fs.statSync(q).isFile()), r = spawnSync(venvPy() || (findPython() || ['python'])[0], f ? [f, ...ar] : rest, { stdio: 'inherit', env: UTF }); process.exit(r.status ?? 1); }
else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 8).join('\n').replace(/^\/\/ ?/gm, '')); process.exit(cmd ? 2 : 0); }
