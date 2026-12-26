# Paper & Ink demo (about 25 s, captions only; it states no facts or figures)
1. `node scripts/wide.mjs new ink-demo --style paper-ink`
2. Copy `script.json` over the project's `script.json`, and `shots.js` over `src/shots.js`.
3. In the project: these four, in order: `.\wide.cmd py estimate .` · `.\wide.cmd run capture cues` · `.\wide.cmd py mix .` · `.\wide.cmd run capture video renders/demo.mp4`
