# Places demo (about 30 s, captions only; it states no facts or figures)
In the skill folder (PowerShell):
1. `node scripts/wide.mjs new places-demo --style paper-ink`
2. `copy examples\places-demo\script.json $HOME\wide-explainer-videos\places-demo\`
3. `copy examples\places-demo\shots.js $HOME\wide-explainer-videos\places-demo\src\`
4. `cd $HOME\wide-explainer-videos\places-demo`
5. `.\wide.cmd py estimate .`, then `.\wide.cmd run capture cues`, then `.\wide.cmd py mix .` (music and sound effects)
6. `.\wide.cmd run capture video renders/demo.mp4`
