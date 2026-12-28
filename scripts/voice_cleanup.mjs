#!/usr/bin/env node
// Voice clean-up of the owner's recordings (references/voice-cleanup.md): DeepFilterNet, EQ, compressor, measured static gain, limiter.
//   node voice_cleanup.mjs <in.wav> [more.wav ...] [--out <folder>] [--lufs -18]
// Writes <folder>/<name>.clean.wav (default folder: renders/voice). Each file gets its own gain so all sections end at the same loudness.
// The deep-filter binary is NOT downloaded automatically. It is looked for in: env DEEP_FILTER, ./voice-tools/, ~/.wide-explainer/voice-tools/
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';

const URL_DF = 'https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-x86_64-pc-windows-msvc.exe';
const args = process.argv.slice(2), inputs = [];
let outDir = 'renders/voice', target = -18;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = args[++i]; else if (args[i] === '--lufs') target = Number(args[++i]); else inputs.push(args[i]);
}
if (!inputs.length || !Number.isFinite(target)) { console.log('usage: voice_cleanup <in.wav> [more.wav ...] [--out <folder>] [--lufs -18]'); process.exit(2); }

const exe = process.platform === 'win32' ? 'deep-filter.exe' : 'deep-filter';
const df = [process.env.DEEP_FILTER, path.resolve('voice-tools', exe), path.join(os.homedir(), '.wide-explainer', 'voice-tools', exe)].find((p) => p && fs.existsSync(p));
if (!df) { console.error(`deep-filter not found. Download it (about 27 MB, ask the owner first) and save it as voice-tools/${exe}:\n  ${URL_DF}`); process.exit(2); }

const run = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) { console.error(`${path.basename(cmd)} failed:\n${r.stderr || r.error}`); process.exit(1); } return r.stderr || ''; };
const lufs = (f) => { const m = [...run('ffmpeg', ['-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)].pop(); return m ? Number(m[1]) : NaN; };
const EQ = 'highpass=f=60,bass=g=4.2:f=170,highshelf=f=3700:g=-4.5,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=180';

fs.mkdirSync(outDir, { recursive: true });
for (const input of inputs) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-'));
  const mono = path.join(tmp, 'v.wav'), eq = path.join(tmp, 'eq.wav'), out = path.join(outDir, path.parse(input).name + '.clean.wav');
  run('ffmpeg', ['-y', '-v', 'error', '-i', input, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', mono]);
  run(df, ['-D', '-o', path.join(tmp, 'df'), mono]);
  run('ffmpeg', ['-y', '-v', 'error', '-i', path.join(tmp, 'df', 'v.wav'), '-af', EQ, '-c:a', 'pcm_f32le', eq]);
  const before = lufs(eq);
  if (!Number.isFinite(before) || before < -60) { console.error(`${input}: no speech found (loudness ${before}); not written`); process.exit(1); }
  const gain = +(target - before).toFixed(2);
  run('ffmpeg', ['-y', '-v', 'error', '-i', eq, '-af', `volume=${gain}dB,alimiter=limit=0.84:level=false`, '-ar', '48000', '-c:a', 'pcm_s16le', out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${input} -> ${out}  (gain ${gain} dB, ${lufs(out)} LUFS)`);
}
