// Screenshot of a project page through headless Chrome (used for the variety contact sheets).
//   node tools/snap.mjs "sheet-variety.html?sheet=graphics" review/graphics.png    (the page sets document.title = 'done' when drawn)
import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FH = process.env.WIDE_EXPLAINER_HOME || process.env.TOOLEMI_HOME || (fs.existsSync(path.join(os.homedir(), '.toolemi')) ? path.join(os.homedir(), '.toolemi') : path.join(os.homedir(), '.wide-explainer'));
const CHROME = process.env.CHROME || (() => { try { return fs.readFileSync(path.join(FH, 'chrome-path'), 'utf8').trim(); } catch { return '/usr/bin/google-chrome'; } })();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((req, r) => { const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); });
await new Promise((res) => srv.listen(0, '127.0.0.1', res)); const port = srv.address().port;
const [page, out] = process.argv.slice(2); const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'snap-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', '--window-size=1920,1200', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])], { stdio: 'ignore' });
let dbg; for (let i = 0; i < 200 && !dbg; i++) { try { dbg = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); } }
const target = await (await fetch(`http://127.0.0.1:${dbg}/json/new?${encodeURIComponent(`http://127.0.0.1:${port}/${page}`)}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pend = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;
let ok = false; for (let i = 0; i < 300; i++) { if ((await ev('document.title')) === 'done') { ok = true; break; } await sleep(100); }
if (!ok) { console.error('page did not finish: ' + (await ev('document.title')) + '  (a script error: open the page with tools/capture.mjs check to see it)'); process.exitCode = 1; }
const data = await ev("document.getElementById('cv').toDataURL('image/png')"); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); console.log(out);
try { ws.close(); } catch {} chrome.kill('SIGKILL'); srv.close(); process.exit(0);
