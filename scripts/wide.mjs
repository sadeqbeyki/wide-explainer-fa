#!/usr/bin/env node
// Cross-platform command line for the skill (Windows PowerShell / macOS / Linux).
//   node wide.mjs setup                      one-time setup: checks Node 22+, ffmpeg, a browser; builds the Python env; downloads the Persian timing model
//   node wide.mjs new <name> [--dir D]       start a video from the Toolemi Wide example (D defaults to ~/toolemi-videos)
//   node wide.mjs promote <project> <element> "<what it is for>"   save a reusable element made in a video into the style library
//   node wide.mjs py <script.py> [args...]   run Python from the private env
//   node wide.mjs selftest                   prove the pipeline on this computer (estimated timing, no voice needed)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FH = process.env.TOOLEMI_HOME || path.join(os.homedir(), '.toolemi'), VENV = path.join(FH, 'venv');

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
    const pkgs = ['numpy', 'scipy', 'sherpa-onnx'], mods = 'import numpy, scipy, sherpa_onnx';
    if (run(PY, ['-c', mods]).status !== 0) { if (has('uv')) run('uv', ['pip', 'install', '--python', PY, '-q', ...pkgs]); else { run(PY, ['-m', 'pip', 'install', '-q', '--upgrade', 'pip']); run(PY, ['-m', 'pip', 'install', '-q', ...pkgs]); } }
    if (run(PY, ['-c', mods]).status === 0) say('python-env', `ok (${VENV})`); else { say('python-env', `BROKEN: run  ${PY} -m pip install ${pkgs.join(' ')}`); ok = false; }
    const w = run(PY, ['-c', `import sys; sys.path.insert(0, r'${path.join(SKILL, 'scripts')}'); import fa_align; fa_align._sherpa_recognizer('fa')`]);
    if (w.status === 0) say('whisper', 'ok (multilingual turbo, Persian timing)'); else { say('whisper', 'model download FAILED (github.com must be reachable; re-run)'); ok = false; }
  }
  console.log(ok ? 'All set' : 'Fix the MISSING items above, then run setup again.'); process.exit(ok ? 0 : 1);
}
function newVideo(args) {
  const [name] = args; if (!name) { console.error('usage: new <name> [--dir <parent>]'); process.exit(2); }
  const i = args.indexOf('--dir'); const parent = i >= 0 ? path.resolve(args[i + 1]) : path.join(os.homedir(), 'toolemi-videos'), dst = path.join(parent, name);
  if (fs.existsSync(dst)) { console.error(`${dst} already exists: pick another name`); process.exit(2); }
  fs.mkdirSync(parent, { recursive: true }); fs.cpSync(path.join(SKILL, 'styles', 'toolemi-wide', 'example'), dst, { recursive: true, filter: (p) => !/[\\/](renders|review)([\\/]|$)/.test(p) });
  for (const d of ['renders', 'review']) fs.mkdirSync(path.join(dst, d), { recursive: true });
  for (const f of ['data/narration.wav', 'data/mix.wav', 'data/lines.json', 'data/words.json', 'data/cues.json']) fs.rmSync(path.join(dst, f), { force: true });
  console.log(dst); console.log(`Read ${path.join(SKILL, 'styles/toolemi-wide/STYLE.md')}, then rewrite script.json + src/shots.js`);
}
function selftest() {
  const T = path.join(os.tmpdir(), 'toolemi-selftest'); fs.rmSync(T, { recursive: true, force: true }); const P = path.join(T, 'v'); fs.mkdirSync(T, { recursive: true });
  const steps = [['new', () => run(process.execPath, [fileURLToPath(import.meta.url), 'new', 'v', '--dir', T])], ['estimate', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/estimate.py'), P])], ['check', () => { const r = run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'check'], { cwd: P }); return { status: /CHECK OK/.test(r.stdout) ? 0 : 1, stderr: r.stdout.slice(-400) }; }],
    ['cues', () => run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'cues'], { cwd: P })], ['mix', () => run(venvPy() || findPython()[0], [path.join(P, 'tools/mix.py'), P])], ['sources', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/sources.py'), 'check', P])], ['subtitles', () => run(venvPy() || findPython()[0], [path.join(SKILL, 'scripts/srt.py'), P])],
    ['draft clip', () => run(process.execPath, [path.join(P, 'tools/capture.mjs'), 'video', 'renders/t.mp4', '2', '4', '--draft'], { cwd: P })]];
  for (const [n, f] of steps) { const r = f(); if (r.status !== 0) { say(n, 'FAILED ' + (r.stderr || '').slice(0, 300)); console.log('SELFTEST FAILED'); process.exit(1); } say(n, 'ok'); }
  console.log('SELFTEST PASSED'); 
}
function promote([proj, name, ...desc]) {
  if (!proj || !name) { console.error('usage: promote <project> <element> "<what it is for>"'); process.exit(2); }
  const src = path.join(path.resolve(proj), 'src', 'library', name + '.js'), dstDir = path.join(SKILL, 'styles', 'toolemi-wide', 'example', 'src', 'library');
  if (!fs.existsSync(src)) { console.error('not found: ' + src); process.exit(2); }
  fs.copyFileSync(src, path.join(dstDir, name + '.js'));
  const mod = fs.readFileSync(src, 'utf8'), args = (mod.match(/args:\s*'([^']*)'/) || [])[1] || '';
  const lib = path.join(SKILL, 'styles', 'toolemi-wide', 'LIBRARY.md'); let t = fs.readFileSync(lib, 'utf8').replace(/\| _\(none yet\)_[^\n]*\n/, '');
  fs.writeFileSync(lib, t.trimEnd() + `\n| ${name} | src/library/${name}.js | ${desc.join(' ')} | ${args} | ${new Date().toISOString().slice(0, 10)} |\n`);
  console.log(`saved ${name} into the style library and listed it in LIBRARY.md`);
}
const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'setup') setup(); else if (cmd === 'new') newVideo(rest); else if (cmd === 'selftest') selftest(); else if (cmd === 'promote') promote(rest);
else if (cmd === 'py') { const r = spawnSync(venvPy() || (findPython() || ['python'])[0], rest, { stdio: 'inherit', env: UTF }); process.exit(r.status ?? 1); }
else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 6).join('\n').replace(/^\/\/ ?/gm, '')); process.exit(cmd ? 2 : 0); }
