# Cast demo (about 20 s, captions only, no sources needed: it states no facts or figures)
1. `node scripts/wide.mjs new cast-demo --style toolemi-wide`
2. Copy `script.json` over the project's `script.json`, and `shots.js` over `src/shots.js`.
3. In the project: these four, in order: `.\wide.cmd py estimate .` · `.\wide.cmd run capture cues` · `.\wide.cmd py mix .` · `.\wide.cmd run capture video renders/demo.mp4`
