// Make the YouTube thumbnail of a project: renders thumb.html (the style's fonts and colours) from thumb.json, saves
//   renders/thumbnail.png (1280x720), renders/thumbnail.jpg (under 2 MB, what YouTube accepts) and renders/thumbnail-small.png (200 px wide: the test that matters on a phone).
//   node scripts/wide.mjs thumbnail <project>        (new projects get a thumb.json to edit; the picture goes in assets/ and has NO text)
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const P = path.resolve(process.argv[2] || '.'), snap = path.join(P, 'tools', 'snap.mjs'), out = path.join(P, 'renders');
if (!fs.existsSync(path.join(P, 'thumb.json'))) { console.error('thumb.json is missing: copy the example from the kit (engine/thumb.json) into the project'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
let r = spawnSync(process.execPath, [snap, 'thumb.html', path.join(out, 'thumbnail.png')], { cwd: P, encoding: 'utf8' });
if (r.status !== 0 || !fs.existsSync(path.join(out, 'thumbnail.png'))) { console.error('could not draw the thumbnail:\n' + (r.stderr || r.stdout)); process.exit(1); }
for (const q of [2, 4, 6]) { r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(out, 'thumbnail.png'), '-q:v', String(q), path.join(out, 'thumbnail.jpg')]); if (fs.statSync(path.join(out, 'thumbnail.jpg')).size < 1.9e6) break; }
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(out, 'thumbnail.png'), '-vf', 'scale=200:-1:flags=lanczos', path.join(out, 'thumbnail-small.png')]);
console.log(`${path.join(out, 'thumbnail.png')}\n${path.join(out, 'thumbnail.jpg')}  (${(fs.statSync(path.join(out, 'thumbnail.jpg')).size / 1e6).toFixed(2)} MB)\n${path.join(out, 'thumbnail-small.png')}  <- look at this one: the title must still be readable at 200 px`);
