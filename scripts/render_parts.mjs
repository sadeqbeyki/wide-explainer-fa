#!/usr/bin/env node
// Renders a project in parts (optionally several at once), then joins them and adds the audio. Slow machines/sandboxes: this is the way to render long videos.
//   node render_parts.mjs <project> <out.mp4> [--seconds 25] [--jobs N] [--draft] [--to <sec>] [--budget <sec>]
// - parts are cached in <project>/renders/parts/: running the command again skips finished parts (resume after an interruption); draft parts are named ..._draft.mp4 so they are never reused by a final build
// - --jobs: parts rendered at the same time (default: CPU cores - 1, at most 4). Each job is a separate Chrome.
// - --budget: stop starting new parts after this many seconds and exit with code 3 ("run again"): for environments where one command may only run a few minutes
// - every part stores a signature of the project (src/, assets/ except thumb*, FPS, data/lines.json, words.json, script.json, sources.json, index.html) in <part>.sig: a part whose signature differs (shots.js was changed, the recording was re-aligned) or that has none (rendered by an older version) is rendered again. --trust-old keeps unsigned parts.
// - every part is test-decoded after rendering and again before the join (--no-verify skips the test), and the joined video is compared with the audio: a gap over 0.5 s stops with exit code 4.
import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
const a = process.argv.slice(2); const flag = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const P = path.resolve(a[0] || '.'), OUT = path.resolve(a[1] || path.join(P, 'renders', 'out.mp4'));
const segLen = +flag('--seconds', 25), jobs = +flag('--jobs', Math.max(1, Math.min(4, os.cpus().length - 1))), budget = +flag('--budget', 1e9), draft = a.includes('--draft');
const dur = JSON.parse(fs.readFileSync(path.join(P, 'data/lines.json'), 'utf8')).duration, to = Math.min(+flag('--to', dur), dur);
const dir = path.join(P, 'renders', 'parts'); fs.mkdirSync(dir, { recursive: true });
const parts = []; for (let s = 0, i = 0; s < to - 1e-6; s += segLen, i++) parts.push({ i, s, e: Math.min(to, s + segLen), file: path.join(dir, `p${String(i).padStart(2, '0')}_${s}_${Math.min(to, s + segLen)}${draft ? '_draft' : ''}.mp4`) });
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const h = crypto.createHash('sha1'); for (const f of [...walk(path.join(P, 'src')), ...['data/lines.json', 'data/words.json', 'script.json', 'sources.json', 'index.html'].map((f) => path.join(P, f))].filter((f) => fs.existsSync(f)).sort()) { h.update(path.relative(P, f).replace(/\\/g, '/')); h.update(fs.readFileSync(f)); }
for (const f of walk(path.join(P, 'assets')).filter((f) => !path.basename(f).startsWith('thumb')).sort()) { h.update(path.relative(P, f).replace(/\\/g, '/')); h.update(fs.readFileSync(f)); }   // pictures used by shots (not the thumbnail art)
h.update('fps ' + (process.env.FPS || 24));
const sig = h.digest('hex').slice(0, 16), trustOld = a.includes('--trust-old'), verifyParts = !a.includes('--no-verify');
const sigOf = (p) => p.file + '.sig', fresh = (p) => fs.existsSync(p.file) && (fs.existsSync(sigOf(p)) ? fs.readFileSync(sigOf(p), 'utf8') === sig : trustOld);
const decodes = (f) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'null', '-'], { encoding: 'utf8' }); return r.status === 0 && !(r.stderr || '').trim(); };
const probe = (f) => parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
let stale = 0; for (const p of parts) if (fs.existsSync(p.file) && !fresh(p)) { stale++; fs.rmSync(p.file, { force: true }); fs.rmSync(p.file.replace(/\.mp4$/, '.v.mp4'), { force: true }); fs.rmSync(sigOf(p), { force: true }); }
if (stale) console.log(`${stale} earlier part(s) were made from a different project state (or by an older version) and are rendered again`);
const todo = parts.filter((p) => !fs.existsSync(p.file)); const t0 = Date.now(); let running = 0, idx = 0, failed = false, stopped = false;
console.log(`${parts.length} parts of ${segLen} s (${todo.length} to render), ${jobs} at a time`);
await new Promise((done) => {
  const next = () => {
    while (running < jobs && idx < todo.length) {
      if ((Date.now() - t0) / 1000 > budget) { stopped = true; break; }
      const p = todo[idx++]; running++; const tmp = p.file + '.part.mp4';
      const c = spawn(process.execPath, [path.join(P, 'tools/capture.mjs'), 'video', tmp, String(p.s), String(p.e), ...(draft ? ['--draft'] : [])], { cwd: P, stdio: ['ignore', 'ignore', 'inherit'] });
      c.on('close', (code) => { running--; if (code === 0 && fs.existsSync(tmp) && (!verifyParts || decodes(tmp))) { fs.renameSync(tmp, p.file); fs.writeFileSync(sigOf(p), sig); console.log(`part ${p.i + 1}/${parts.length} done (${Math.round((Date.now() - t0) / 1000)} s)`); } else { failed = true; fs.rmSync(tmp, { force: true }); console.error(`part ${p.i + 1} failed` + (code === 0 && fs.existsSync(tmp) === false ? ' (it did not decode cleanly: drawn again next time)' : '')); } next(); });
    }
    if (running === 0 && (idx >= todo.length || stopped || failed)) done();
  }; next();
});
if (failed) process.exit(1);
if (parts.some((p) => !fs.existsSync(p.file))) { console.log('time budget used: run the same command again to continue'); process.exit(3); }
if (verifyParts) { const broken = parts.filter((p) => !decodes(p.file)); if (broken.length) { for (const p of broken) { fs.rmSync(p.file, { force: true }); fs.rmSync(sigOf(p), { force: true }); fs.rmSync(p.file.replace(/\.mp4$/, '.v.mp4'), { force: true }); } console.error(`BROKEN PART(S) removed: ${broken.map((p) => 'p' + String(p.i).padStart(2, '0')).join(', ')} (decoding errors). Run the same command again: they are rendered again.`); process.exit(4); } }
// join: video only from the parts, then the complete mixed audio once (no gaps at the joins)
const list = path.join(dir, 'list.txt'); const vids = [];
for (const p of parts) { const v = p.file.replace(/\.mp4$/, '.v.mp4'); if (!fs.existsSync(v)) spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', p.file, '-an', '-c:v', 'copy', v], { stdio: 'inherit' }); vids.push(v); }
fs.writeFileSync(list, vids.map((v) => `file '${v.replace(/\\/g, '/')}'`).join('\n'));
const all = path.join(dir, 'all.mp4'); spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', all], { stdio: 'inherit' });
const mix = path.join(P, 'data/mix.wav');
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', all, ...(fs.existsSync(mix) ? ['-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : ['-c', 'copy']), '-movflags', '+faststart', OUT], { stdio: 'inherit' });
if (r.status !== 0) { console.log('join failed'); process.exit(r.status || 1); }
const want = Math.min(to, fs.existsSync(mix) ? probe(mix) || to : to), got = probe(OUT);
if (!(Math.abs(got - want) <= 0.5)) { console.error(`JOIN CHECK FAILED: ${OUT} is ${got.toFixed(2)} s but should be ${want.toFixed(2)} s. Delete renders/parts and render again.`); process.exit(4); }
console.log(OUT + `  (${got.toFixed(1)} s, matches the audio)`);
