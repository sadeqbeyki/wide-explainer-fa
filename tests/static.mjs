// Static checks: syntax of every script, valid JSON, themes, no leftovers or private paths in the folder.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let bad = 0; const fail = (m) => { bad++; console.log('FAIL  ' + m); }, ok = (m) => console.log('ok    ' + m);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (['.git', 'node_modules', 'fonts'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(SKILL), rel = (f) => path.relative(SKILL, f).replace(/\\/g, '/');
let n = 0; for (const f of files.filter((f) => /\.(mjs|js)$/.test(f))) { const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); n++; if (r.status !== 0) fail(`syntax ${rel(f)}: ${(r.stderr || '').split('\n')[0]}`); } ok(`${n} JS files parsed`);
const py = ['python3', 'python'].find((c) => spawnSync(c, ['--version']).status === 0);
if (py) { n = 0; for (const f of files.filter((f) => f.endsWith('.py'))) { const r = spawnSync(py, ['-c', `import ast,sys;ast.parse(open(sys.argv[1],encoding='utf-8').read())`, f], { encoding: 'utf8' }); n++; if (r.status !== 0) fail(`syntax ${rel(f)}`); } ok(`${n} Python files parsed`); }
n = 0; for (const f of files.filter((f) => f.endsWith('.json'))) { n++; try { JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { fail(`JSON ${rel(f)}: ${e.message}`); } } ok(`${n} JSON files valid`);
const st = spawnSync(process.execPath, [path.join(SKILL, 'scripts', 'wide.mjs'), 'styles', '--check'], { encoding: 'utf8' }); if (st.status !== 0) fail('styles --check:\n' + st.stdout); else ok('every style theme is valid');
for (const f of files) if (!/__pycache__/.test(f) && (/\.(bak|orig)$|known-issues-local\.md$/.test(f) || /^project\//.test(rel(f)))) fail(`leftover file: ${rel(f)}`);   // __pycache__ is made by running the tests themselves (git-ignored)
const text = files.filter((f) => /\.(md|mjs|js|py|json|yml|html|txt|cmd|ps1|sh)$/.test(f) && !/^tests\//.test(rel(f)));
for (const f of text) { const t = fs.readFileSync(f, 'utf8'); for (const [re, what] of [[/[A-Z]:\\(Users|Projects)\\/, 'a personal Windows path'], [/\/home\/claude\/(?!clean)/, 'a sandbox path'], [/(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|api[_-]?key["']?\s*[:=]\s*["'][A-Za-z0-9]{16,})/i, 'something that looks like a secret']]) if (re.test(t) && !/known-issues|CHANGELOG|DEVELOPMENT/.test(rel(f))) fail(`${what} in ${rel(f)}`); }
ok('no leftovers, personal paths or secrets');
const cfg = JSON.parse(fs.readFileSync(path.join(SKILL, 'skill.config.json'), 'utf8')), ch = fs.readFileSync(path.join(SKILL, 'CHANGELOG.md'), 'utf8'); if (!ch.includes('## ' + cfg.version)) fail(`CHANGELOG.md has no entry for version ${cfg.version}`); else ok(`CHANGELOG has version ${cfg.version}`);
process.exit(bad ? 1 : 0);
