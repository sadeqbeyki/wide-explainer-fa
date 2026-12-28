// A real screenshot of the page a quote comes from, with the place of the quote, ready for photo().
//   node tools/paper_shot.mjs <url or file.html> --quote-file quote.txt assets/p1.png      (or the quote as an argument, Latin text only)
// Writes the PNG and <name>.json with "highlight": [[x, y, w, h], ...] (fractions of the picture). The quote must be on the page word for word.
// It never draws or rewrites page text. PDFs and paywalls: ask the person for their own screenshot instead.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const a = process.argv.slice(2), qi = a.indexOf('--quote-file');
const [src, q, out] = qi >= 0 ? [a[0], fs.readFileSync(a[qi + 1], 'utf8').replace(/^\uFEFF/, '').trim(), a[qi + 2]] : a;
if (!src || !q || !out) { console.error('usage: paper_shot <url|file> "<quote>" | --quote-file q.txt  <out.png>'); process.exit(2); }
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  (() => { try { const h = process.env.HOME || process.env.USERPROFILE || ''; for (const d of ['.toolemi', '.wide-explainer']) { const f = path.join(process.env.WIDE_EXPLAINER_HOME || path.join(h, d), 'chrome-path'); if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trim(); } } catch {} return ''; })()].find((p) => p && fs.existsSync(p));
if (!CHROME) { console.error('Chrome not found: set CHROME=/path/to/chrome'); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
let code = 0;
try {
  let port; for (let i = 0; i < 200 && !port; i++) { try { port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { pend.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true }))?.result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: /^https?:|^file:/.test(src) ? src : pathToFileURL(path.resolve(src)).href });
  for (let i = 0; i < 150; i++) { await sleep(200); if ((await ev('document.readyState')) === 'complete') break; }
  await sleep(500);
  const rects = await ev(`(() => { getSelection().removeAllRanges(); if (!window.find(${JSON.stringify(q)})) return null; return [...getSelection().getRangeAt(0).getClientRects()].filter((r) => r.width > 2).map((r) => [r.x + scrollX, r.y + scrollY, r.width, r.height]); })()`);
  if (!rects?.length) throw new Error('the quote was not found on this page word for word');
  await ev('getSelection().removeAllRanges()');
  const top = Math.min(...rects.map((r) => r[1])), bot = Math.max(...rects.map((r) => r[1] + r[3])), h = Math.max(620, bot - top + 240), y = Math.max(0, (top + bot) / 2 - h / 2);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: 1100, height: h, scale: 1 } });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  const hl = rects.map(([x, ry, w, rh]) => [x / 1100, (ry - y) / h, w / 1100, rh / h].map((v) => +v.toFixed(4)));
  fs.writeFileSync(out.replace(/\.png$/i, '') + '.json', JSON.stringify({ source: src, quote: q, highlight: hl }, null, 1));
  console.log(`${out}: quote found in ${rects.length} line(s); highlight boxes in ${path.basename(out).replace(/\.png$/i, '.json')}. Look at the picture before using it.`);
  ws.close();
} catch (e) { console.error(e.message); code = 1; }
chrome.kill('SIGKILL'); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(code); }, 300);
