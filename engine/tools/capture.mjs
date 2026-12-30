// Frame-exact capture through headless Chrome. No npm packages (Node 22+). Run from the project folder.
//   node tools/capture.mjs check                         boot, list shots + captions, report errors
//   node tools/capture.mjs cues                          write data/cues.json (the sound cues, for tools/mix.py)
//   node tools/capture.mjs sheet review/all.jpg [step=0.5] [cols=9]   contact sheet, a frame every `step` s, time-stamped
//   node tools/capture.mjs frames review/full "1.2,8.4"  full-size JPEGs of those times (seconds; keep the quotes in PowerShell)
//   node tools/capture.mjs video renders/out.mp4 [start end] [--draft]   the film (24 fps; FPS=30 for 30) with data/mix.wav if it exists
//   node tools/capture.mjs thumb review/thumb.jpg <t> "عنوان کوتاه" ["زیرعنوان"]   YouTube thumbnail 1280x720 (frame + big title)
//   node tools/capture.mjs purity [n=60]                 frames must depend only on their time: draws n times forward and backward and compares pixels (finds leaked canvas state)
//   node tools/capture.mjs chapters                      print the YouTube chapter list (timestamps from script.json chapters + the narration timing)
//   node tools/capture.mjs preview                       serve the project and print a URL to watch it in a browser
// CHROME=/path/to/chrome overrides the browser.
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = +(process.env.FPS || 24);
const CHROME = [process.env.CHROME, (() => { try { return fs.readFileSync(path.join(process.env.WIDE_EXPLAINER_HOME || process.env.TOOLEMI_HOME || (() => { const h = process.env.HOME || process.env.USERPROFILE || '', l = path.join(h, '.toolemi'); return fs.existsSync(l) ? l : path.join(h, '.wide-explainer'); })(), 'chrome-path'), 'utf8').trim(); } catch { return ''; } })(), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
  '/usr/bin/chromium-browser', '/snap/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => p && fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2), flags = new Set(args.filter((a) => a.startsWith('--')));
const [mode, ...rest] = args.filter((a) => !a.startsWith('--'));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf',
  '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
function serve(port = 0) {
  return new Promise((res) => {
    const srv = http.createServer((req, r) => {
      const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(r);
    });
    srv.listen(port, '127.0.0.1', () => res(srv));
  });
}

async function openPage(port) {
  if (!CHROME) throw new Error('Chrome not found: install Google Chrome or set CHROME=/path/to/chrome');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--window-size=1920,1080', '--disable-gpu', '--disable-accelerated-2d-canvas',   // GPU canvas rendered black frames on Windows
    '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.env.SOFTWARE_GL ? ['--use-angle=swiftshader'] : []), ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
  let dbg;
  for (let i = 0; i < 200 && !dbg; i++) { try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
  if (!dbg) throw new Error('Chrome did not start');
  const r = await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/index.html?capture=1${process.env.QS || ''}${(flags.has('--draft') || mode === 'sheet') ? '&res=0.5' : ''}`)}`, { method: 'PUT' });
  const target = await r.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERROR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const x = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (x.exceptionDetails) throw new Error(x.exceptionDetails.exception?.description || x.exceptionDetails.text); return x.result.value; };
  await send('Runtime.enable');
  for (let i = 0; ; i++) {
    const st = await ev('window.OP ? (OP.bootError ? "ERR:" + OP.bootError : OP.ready) : false').catch(() => false);
    if (st === true) break;
    if (typeof st === 'string') throw new Error('boot failed: ' + st + '\n' + logs.join('\n'));
    if (i > 1200) throw new Error('boot timeout\n' + logs.join('\n'));
    await sleep(100);
  }
  const close = () => { try { ws.close(); } catch {} chrome.kill('SIGKILL'); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 300); };
  return { ev, logs, close };
}
const jpg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const FRAME = (t, q, label) => `(() => { const d = OP.frame(${t}, ${q}); ${label ? `const cv = document.getElementById('cv'), c = cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.fillStyle = '#000'; c.fillRect(0, 0, 250, 86); c.fillStyle = '#fff'; c.font = '700 60px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('${(+t).toFixed(2)}', 14, 64); return cv.toDataURL('image/jpeg', ${q});` : 'return d;'} })()`;

const frameTimes = rest.slice(1).join(',').split(/[,\s]+/).filter(Boolean).map(Number);   // PowerShell splits an unquoted 1.2,8.4 into two arguments
if (mode === 'frames' && (!rest[0] || /^[\d.,\s]+$/.test(rest[0]) || !frameTimes.length || !frameTimes.every(Number.isFinite))) {
  console.log('usage: frames <folder> <t1,t2,...>   (full-size JPEGs of those seconds)\n  e.g.  node tools/capture.mjs frames review/full "1.2,8.4"'); process.exit(2);
}
const srv = await serve(mode === 'preview' ? 8765 : 0), port = srv.address().port;
if (mode === 'preview') { console.log(`open http://127.0.0.1:${port}/  (Ctrl+C to stop)`); }
else {
  const P = await openPage(port);
  try {
    const dur = await P.ev('OP.duration()');
    if (mode === 'check') {
      console.log(`duration ${dur.toFixed(2)} s`);
      for (const s of await P.ev('OP.shots()')) console.log(`${s.id.padEnd(5)} ${s.at.toFixed(2).padStart(6)} → ${s.end.toFixed(2).padStart(6)}  (${(s.end - s.at).toFixed(2)} s)  ${s.note}`);
      console.log('captions:'); for (const c of await P.ev('OP.captions()')) console.log(`  ${c.s.toFixed(2).padStart(6)}–${c.e.toFixed(2).padEnd(6)} ${c.text}`);
      // text safety: every fillText on the picture is measured after the current transform (zoom included); text that leaves the picture is an ERROR, text closer than 3 % to an edge a WARNING (--no-safe skips this)
      const safe = !process.argv.includes('--no-safe');
      if (safe) await P.ev(`(() => { const C = CanvasRenderingContext2D.prototype, F = C.fillText, cv = document.getElementById('cv'); window.__probe = []; window.__on = false; window.__t = 0;
        C.fillText = function (txt, x, y) { try { if (window.__on && this.canvas === cv && this.globalAlpha > 0.12 && String(txt).trim()) { const m = this.measureText(String(txt)), w = m.width, asc = m.actualBoundingBoxAscent || 20, des = m.actualBoundingBoxDescent || 6, al = this.textAlign, rtl = this.direction === 'rtl', right = al === 'right' || (al === 'start' && rtl) || (al === 'end' && !rtl), x0 = right ? x - w : al === 'center' ? x - w / 2 : x, T = this.getTransform();
          const pts = [[x0, y - asc], [x0 + w, y - asc], [x0, y + des], [x0 + w, y + des]].map(([px, py]) => [T.a * px + T.c * py + T.e, T.b * px + T.d * py + T.f]), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
          window.__probe.push({ t: window.__t, s: String(txt).slice(0, 36), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }); } } catch (e) {} return F.apply(this, arguments); }; })()`);
      let bad = 0; for (let t = 0; t < dur; t += 0.25) { try { await P.ev(`window.__t = ${t}; window.__on = ${safe}; OP.draw(${t}); window.__on = false;`); } catch (e) { bad++; console.log(`ERROR at ${t.toFixed(2)}: ${e.message.split('\n')[0]}`); } }
      if (safe) {
        const sh = await P.ev('OP.shots()'), CW = await P.ev("document.getElementById('cv').width"), CH = await P.ev("document.getElementById('cv').height"), k = CW / 1920, worst = new Map();
        for (const b of await P.ev('window.__probe')) {
          const shot = sh.find((x) => b.t >= x.at && b.t < x.end); if (!shot || b.t - shot.at < 0.9 || shot.end - b.t < 0.15) continue;   // not while the shot is still animating in or out
          const over = [['left', -b.x0], ['right', b.x1 - CW], ['top', -b.y0], ['bottom', b.y1 - CH]].map(([n, v]) => [n, v / k]).filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1])[0];
          const near = [['left', 0.03 * CW - b.x0], ['right', b.x1 - 0.97 * CW], ['top', 0.03 * CH - b.y0], ['bottom', b.y1 - 0.97 * CH]].map(([n, v]) => [n, v / k]).filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1])[0];
          const key = shot.id + '|' + b.s; const cur = worst.get(key); const sev = over ? 2 : near ? 1 : 0; if (sev && (!cur || sev > cur.sev || (sev === cur.sev && (over || near)[1] > cur.px))) worst.set(key, { sev, shot, text: b.s, side: (over || near)[0], px: (over || near)[1], t: b.t });
        }
        for (const w of [...worst.values()].sort((p, q) => q.sev - p.sev || p.shot.at - q.shot.at)) { if (w.sev === 2) bad++; console.log(`${w.sev === 2 ? 'ERROR' : 'WARN '} ${w.shot.id} at ${w.t.toFixed(2)} s: text «${w.text}» ${w.sev === 2 ? 'is CUT OFF at the ' + w.side + ' edge by' : 'is closer than 3 % to the ' + w.side + ' edge:'} ${Math.round(w.px)} px (1920 px scale)`); }
        console.log(`text safety: ${[...worst.values()].filter((w) => w.sev === 2).length} cut off, ${[...worst.values()].filter((w) => w.sev === 1).length} near an edge`);
      }
      for (const m of await P.ev('OP.misses ? OP.misses() : []')) { bad++; console.log(`ERROR word not found: «${m.word}» in line ${m.line}: that beat fell back to the line start + 0.6 s (a renamed person or a rewritten line: fix the word in shots.js)`); }
      if (P.logs.length) console.log(P.logs.join('\n'));
      console.log(`${(await P.ev('OP.shots()')).length} shots (give this number to: node tools/variety_lint.mjs --expect N)`);
      console.log(bad || P.logs.length ? 'CHECK FAILED' : 'CHECK OK');
    } else if (mode === 'cues') {
      const cues = await P.ev('OP.cues()');
      fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
      fs.writeFileSync(path.join(ROOT, 'data/cues.json'), JSON.stringify({ duration: dur, cues }, null, 1));
      console.log(`data/cues.json: ${cues.length} cues, ${dur.toFixed(2)} s`);
    } else if (mode === 'frames') {
      const dir = path.resolve(ROOT, rest[0] || 'review/frames'); fs.mkdirSync(dir, { recursive: true });
      for (const t of frameTimes) { fs.writeFileSync(path.join(dir, `t${t.toFixed(2)}.jpg`), jpg(await P.ev(FRAME(t, 0.92)))); }
      console.log(dir);
    } else if (mode === 'sheet') {
      const out = path.resolve(ROOT, rest[0] || 'review/all.jpg'), step = +(rest[1] || 0.5), cols = +(rest[2] || 9);
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-sheet-')); let n = 0;
      for (let t = step / 2; t < dur; t += step) fs.writeFileSync(path.join(tmp, `f${String(n++).padStart(4, '0')}.jpg`), jpg(await P.ev(FRAME(t, 0.8, true))));
      const rows = Math.ceil(n / cols); fs.mkdirSync(path.dirname(out), { recursive: true });
      const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%04d.jpg'), '-vf', `scale=384:216,tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out]);
      fs.rmSync(tmp, { recursive: true, force: true });
      if (r.status) throw new Error('ffmpeg: ' + r.stderr); console.log(`${out} (${n} frames, every ${step} s)`);
    } else if (mode === 'gaps') {
      // sparse = almost nothing drawn below the title band (y 300-930): counts bright or coloured pixels every 4th pixel, every 0.5 s
      const need = +(rest[0] || 2), shots = await P.ev('OP.shots()');
      const cnt = await P.ev(`(() => { const cv = document.getElementById('cv'), c = cv.getContext('2d'), out = []; for (let t = 0.25; t < ${dur}; t += 0.5) { OP.draw(t); const d = c.getImageData(60, 300, 1800, 630).data, w = 1800; let n = 0; for (let y = 0; y < 630; y += 4) for (let x = 0; x < 1800; x += 4) { const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if ((r + g + b) / 3 > 120 || mx - mn > 90) n++; } out.push(n); } return out; })()`);
      const sid = (t) => (shots.find((s) => t >= s.at && t < s.end) || {}).id || '-'; let i = 0, found = 0;
      while (i < cnt.length) { if (cnt[i] < 40) { let j = i; while (j < cnt.length && cnt[j] < 40) j++; const a = i * 0.5, b = j * 0.5; if (b - a >= need) { found++; console.log(`${a.toFixed(2).padStart(7)} - ${b.toFixed(2).padStart(7)}  (${(b - a).toFixed(1)} s)  ${sid(a + 0.25)}`); } i = j; } else i++; }
      console.log(found ? `GAPS: ${found} stretch(es) of ${need} s or more with almost nothing on screen: give each shot something to show from its first second` : `GAPS OK: no stretch of ${need} s or more is empty`);
    } else if (mode === 'eval') {
      console.log(JSON.stringify(await P.ev(rest[0]), null, 1));
    } else if (mode === 'purity') {
      // draw(t) must be a pure function of t. The same times are drawn forward and then backward and the pixels compared: a difference means state leaked
      // from one frame to the next (a clip or transform that was not restored, a variable changed while drawing), which shows up as pieces of another shot on screen.
      const n = +(rest[0] || 60), shots = await P.ev('OP.shots()');
      const r = await P.ev(`(() => { const cv = document.getElementById('cv'), c = cv.getContext('2d'), N = ${n}, D = ${dur}, ts = []; for (let i = 0; i < N; i++) ts.push(+(0.1 + (D - 0.3) * i / (N - 1)).toFixed(3));
        const h = (t) => { OP.draw(t); const d = c.getImageData(0, 0, cv.width, cv.height).data; let x = 2166136261; for (let i = 0; i < d.length; i += 13) { x ^= d[i]; x = Math.imul(x, 16777619); } return x >>> 0; };
        const fwd = ts.map(h), rev = ts.slice().reverse().map(h).reverse(), bad = []; for (let i = 0; i < N; i++) if (fwd[i] !== rev[i]) bad.push(ts[i]); return { bad, N }; })()`);
      const sid = (t) => (shots.find((x) => t >= x.at && t < x.end) || {}).id || '-';
      if (r.bad.length) { r.bad.forEach((t) => console.log(`${t.toFixed(2).padStart(7)} s  ${sid(t)}  differs depending on which frame was drawn before it`)); console.log(`PURITY FAILED: ${r.bad.length} of ${r.N} frames depend on earlier frames: the engine already restores the canvas state after every shot, so look for a module-level variable, cache or random generator that is changed while drawing`); process.exitCode = 1; }
      else console.log(`PURITY OK: ${r.N} frames are identical whatever was drawn before them`);
    } else if (mode === 'bench') {
      const r = await P.ev(`(() => { const cv = document.getElementById('cv'), c = cv.getContext('2d'), out = []; for (const s of OP.shots()) { const t = (s.at + s.end) / 2; OP.draw(t - 0.01); c.getImageData(0, 0, 1, 1); const t0 = performance.now(); for (let i = 0; i < 3; i++) { OP.draw(t + i * 0.01); c.getImageData(0, 0, 1, 1); } out.push(s.id + ' ' + ((performance.now() - t0) / 3).toFixed(0) + ' ms'); } return out; })()`);
      console.log(r.join('\n'));
    } else if (mode === 'thumb') {
      const out = path.resolve(ROOT, rest[0] || 'review/thumb.jpg'); fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, jpg(await P.ev(`OP.thumb(${+(rest[1] || 3)}, ${JSON.stringify(rest[2] || '')}, ${JSON.stringify(rest[3] || '')})`))); console.log(out);
    } else if (mode === 'chapters') {
      const fmt = (t) => { t = Math.max(0, Math.floor(t)); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
      const ch = await P.ev('OP.chapters()'); if (!ch.length) console.log('no "chapters" in script.json'); else { ch[0].at = 0; console.log(ch.map((c) => `${fmt(c.at)} ${c.title}`).join('\n')); if (ch.length < 3) console.log('(YouTube needs at least 3 chapters, the first at 0:00, each at least 10 s long)'); }
    } else if (mode === 'video') {
      const out = path.resolve(ROOT, rest[0] || 'renders/video.mp4'); fs.mkdirSync(path.dirname(out), { recursive: true });
      const mix = path.join(ROOT, 'data/mix.wav'), hasMix = fs.existsSync(mix), a0 = rest[1] ? +rest[1] : 0, a1 = rest[2] ? Math.min(+rest[2], dur) : dur, n = Math.round((a1 - a0) * FPS);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
        ...(hasMix ? ['-ss', String(a0), '-t', String(a1 - a0), '-i', mix] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']), '-map', '0:v', '-map', '1:a',
        '-c:v', 'libx264', '-preset', flags.has('--draft') ? 'ultrafast' : 'veryfast', '-crf', flags.has('--draft') ? '28' : '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      const t0 = Date.now();
      for (let i = 0; i < n; i++) {
        const b = jpg(await P.ev(FRAME(a0 + i / FPS, flags.has('--draft') ? 0.8 : 0.93)));
        if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % 150 === 0) process.stdout.write(`\r${i}/${n} frames`);
      }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r));
      console.log(`\r${out} (${n} frames, ${hasMix ? 'with data/mix.wav' : 'SILENT: no data/mix.wav'}, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    } else console.log('modes: check · gaps · cues · sheet · frames · video · preview');
  } finally { P.close(); srv.close(); }
}
