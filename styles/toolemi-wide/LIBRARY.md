# Toolemi Wide — element library
Elements made for one video that can serve others live in `example/src/library/<name>.js` (every new video gets them, because `new` copies the example).
How an element gets here: during a video, when the topic needs a chart / shape / icon / diagram that the kit lacks, Claude **builds it in the style's standards** (code only, `_template.js` rules), shows a preview frame, and — once the person approves — runs
`node scripts/wide.mjs promote <project> <name> "<what it is for>"`, which copies it into the skill and adds a row below. Elements that depend on one video's content are not promoted.
| element | file | for | args | first used |
|---|---|---|---|---|
