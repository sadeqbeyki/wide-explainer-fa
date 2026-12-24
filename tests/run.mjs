// The skill's own tests.   node scripts/wide.mjs test [--dev] [--update-golden]
//   (default)  static checks, the Python units (sources gate against a local web server, silent titles, line ids, recording sheet), the engine smoke test of every style
//   --dev      also: the golden drawing hash of the default style, and browser tests (selftest of every style, text safety, frame purity) when Chrome is found
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SKILL = path.resolve(HERE, '..'), args = process.argv.slice(2), dev = args.includes('--dev');
const py = () => { for (const c of [['python3'], ['python'], ['py', '-3']]) { const r = spawnSync(c[0], [...c.slice(1), '--version']); if (r.status === 0) return c; } return null; };
const suites = [['static', process.execPath, [path.join(HERE, 'static.mjs')]], ['engine (every style, no browser)', process.execPath, [path.join(HERE, 'engine.mjs'), ...args]]];
const P = py(); if (P) suites.push(['python units', P[0], [...P.slice(1), path.join(HERE, 'units.py')]]); else console.log('SKIP  python units (Python not found)');
if (dev) suites.push(['browser (Chrome)', process.execPath, [path.join(HERE, 'browser.mjs')]]);
let failed = 0;
for (const [name, cmd, a] of suites) { console.log(`\n=== ${name}`); const r = spawnSync(cmd, a, { cwd: SKILL, stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); if (r.status !== 0) { failed++; console.log(`FAILED: ${name}`); } }
console.log(failed ? `\nTESTS FAILED (${failed} suite(s))` : '\nTESTS PASSED'); process.exit(failed ? 1 : 0);
