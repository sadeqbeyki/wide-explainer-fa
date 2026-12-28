# Real pictures: paper pages, experiments, labs, tools

List each picture in `script.json` `"images": {"p1": "assets/p1.png"}` and draw it with `photo(lt, 'p1', {...})` (`src/core/wide.js`): `zoom` + `zoomAt`, `highlight` + `hlAt` (time both to the spoken word with `Wd`), `credit`, `reconstructed`.

**A page of a paper or article** is always the real page, in its own language. Never generate, retype or redraw it.
- Open web page: `node tools/paper_shot.mjs <url> "the exact sentence" assets/p1.png` (writes `p1.json` with the highlight boxes).
- PDF or paywall: ask the person for a screenshot; estimate the highlight regions as fractions and check them on a frame.
- Show only the part being discussed, with the source named. An open-access licence (CC BY) is the safest.

**Photos** (experiment, laboratory, instrument), in this order:
1. A photo with a free licence or public domain (Wikimedia Commons and the like): check the licence on its page, write the credit.
2. Otherwise an own picture of the same subject, made by Claude or from a prompt the person gives to an image model; `reconstructed: true` puts «تصویر بازسازی‌شده» under it.
- Never a close copy of a protected photo: a near copy can still infringe. Claude is not a lawyer; say so when the question comes up.
- A generated picture is never evidence: no invented data, charts, documents or results in it, and no face of a real person.
- A realistic generated picture: YouTube asks the uploader to declare altered or synthetic content. Remind the person at delivery.
