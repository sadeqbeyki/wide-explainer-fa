#!/usr/bin/env node
// Finds a browser for rendering; if there is none (typically a locked-down Linux sandbox) installs a headless Chromium from npm.
// Prints the path and saves it to <home>/chrome-path (capture.mjs reads that file). Works with WebGL (SwiftShader), .
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const FH = process.env.WIDE_EXPLAINER_HOME || process.env.TOOLEMI_HOME || (fs.existsSync(path.join(os.homedir(), '.toolemi')) ? path.join(os.homedir(), '.toolemi') : path.join(os.homedir(), '.wide-explainer')); fs.mkdirSync(FH, { recursive: true });
const save = (p) => { fs.writeFileSync(path.join(FH, 'chrome-path'), p); console.log(p); };
const cands = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
// A Chromium that Playwright already installed (Claude's own sandbox has one in /opt/pw-browsers; ~/.cache/ms-playwright on a developer PC)
const pwRoots = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', path.join(os.homedir(), '.cache', 'ms-playwright'), path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright'), path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')].filter(Boolean);
for (const root of pwRoots) { try { for (const d of fs.readdirSync(root).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) cands.push(path.join(root, d, sub)); } catch {} }
const real = cands.find((p) => p && fs.existsSync(p));
if (real) { save(real); process.exit(0); }
if (process.platform !== 'linux') { console.error('No Chrome/Edge found. Install Google Chrome (google.com/chrome) or set CHROME=/path/to/chrome.'); process.exit(1); }
const dir = path.join(FH, 'chrome-npm'); fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(path.join(dir, 'node_modules/@sparticuz/chromium'))) {
  console.error('No Chrome found: installing a headless Chromium from npm (~65 MB, once) ...');
  fs.writeFileSync(path.join(dir, 'package.json'), '{"name":"chrome-npm","private":true,"type":"module"}');
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', dir, '@sparticuz/chromium@' + (process.env.CHROMIUM_VERSION || '158.0.0')], { stdio: ['ignore', 'ignore', 'inherit'] });
}
const mod = await import(pathToFileURL(path.join(dir, 'node_modules/@sparticuz/chromium/build/index.js')).href);
const exe = await (mod.default || mod).executablePath();
const wrap = path.join(FH, 'chrome-wrap.sh');
fs.writeFileSync(wrap, `#!/bin/sh\n# headless Chromium for sandboxes: old-style headless, no zygote, software GL (WebGL works)\nfor a in "$@"; do case "$a" in --headless=new) a="--headless";; esac; set -- "$@" "$a"; shift; done\nexec "${exe}" --no-zygote --in-process-gpu --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --disable-dev-shm-usage "$@"\n`, { mode: 0o755 });
save(wrap);
