// The card that closes a chapter: a hand-drawn check mark where the chapter card shows its number, the divider, and «نتیجه‌گیری» over a bold label (e.g. «فصل اول»).
// The title is ON SCREEN ONLY: the narrator says the conclusion itself, so give the script line `"silent": true` (scripts/silent_titles.py does it for «نتیجه‌گیری فصل N» lines).
// Pure function of lt (local time). Written in lie-1 as concCard(); made general here: the label is a parameter.
import { ctx, Z, seg, eo, eio } from '../core/lib.js';
import { T, glow, halo } from '../core/world.js';
import { doodle } from '../core/variety.js';
import { twoTone } from '../core/wide.js';

export function conclusionCard(lt, label, o = {}) {
  halo(Z.cx + 480, Z.cy, 520, T.aqua, 0.16);
  doodle('check', Z.cx - 380, Z.cy - 10, 2.4, eo(seg(lt, 0.1, 1.0)), T.amber);
  glow(() => { ctx.beginPath(); ctx.moveTo(Z.cx - 40, Z.cy - 190); ctx.lineTo(Z.cx - 40, Z.cy + 190); }, T.mist, 2.5, eio(seg(lt, 0.1, 0.8)), 500, 0.6);
  twoTone(o.top || 'نتیجه‌گیری', label, Z.cx + 760, Z.cy + 10, 104, lt - 0.1, { ruleW: 420 });
}
