// Demo of the characters and cute icons: four beats, each timed to the narration.
import { clamp } from './core/lib.js';
import { L } from './core/timing.js';
import { makeVariety, backdrop, ic } from './core/variety.js';
import { horizon, TINTS } from './core/world.js';
import { twoTone } from './core/wide.js';
import { figure, crowd } from './core/cast.js';
import { cast } from './core/people.js';
import { icons } from './core/icons2.js';
import { props } from './core/props.js';
import { sticker } from './core/cute.js';

const at = (lt, t0, d = 0.9) => clamp((lt - t0) / d);
export function buildShots(script = {}) {
  const S = [], V = makeVariety(script.seed ?? 1);
  const add = (o) => { o.trans = S.length ? V.nextTrans() : 'mist'; S.push(o); };
  const bd = (t, o) => backdrop(t, !!o.light, V.profile, o.tint || null);

  { const o = { id: 'S01', at: 0, note: 'a little street: people hop in' };
    add({ ...o, draw(lt, d, t) { bd(t, o); horizon(780, t);
      props.house(1660, 780, 1.2, at(lt, 0.1), 1); props.tree(260, 780, 1.25, at(lt, 0.2), t);
      crowd(960, 800, 1.35, at(lt, 0.3, 1.8), t, [{ dx: -300, ...cast('grandma') }, { dx: -150, ...cast('girl') }, { dx: 0, ...cast('greeter') }, { dx: 150, ...cast('student') }, { dx: 300, ...cast('grandpa') }]);
      twoTone('هر آدمی', 'داستان خودش', 1760, 190, 84, lt - 0.3, { ruleW: 360 }); } }); }

  { const st = L('l2') - 0.08; const o = { id: 'S02', at: st, tint: TINTS.teal, note: 'three roles: read, ask, discover' };
    add({ ...o, draw(lt, d, t) { bd(t, o); horizon(800, t, { n: 2 });
      figure(1500, 800, 1.7, at(lt, 0.05), { ...cast('sitter'), t });
      figure(960, 800, 1.7, at(lt, 0.7), { ...cast('thinker'), t });
      figure(440, 800, 1.7, at(lt, 1.4), { ...cast('detective'), face: 'happy', t });
      icons.bookStack(1500, 300, 0.9, at(lt, 0.4), t, { face: 'smile' }); icons.headPuzzle(960, 280, 0.9, at(lt, 1.1), t); icons.camera(440, 300, 0.9, at(lt, 1.8), t, { shine: true }); } }); }

  { const st = L('l3') - 0.08; const o = { id: 'S03', at: st, note: 'a happy brain lights up' };
    add({ ...o, draw(lt, d, t) { bd(t, o);
      icons.brain(960, 430, 2.2, at(lt, 0.05), t, { face: lt > 1.1 ? 'happy' : 'think', shine: lt > 1.1 });
      sticker((x, y, s, p) => ic.bulb(x, y, s, p, 1), 1540, 330, 1.15, at(lt, 0.8), t, { tone: 'amber', face: 'happy', faceAt: [0, -46, 0.95], shine: true });
      figure(420, 820, 1.8, at(lt, 0.3), { ...cast('surprised'), face: lt > 1.1 ? 'wow' : 'think', t, look: 1 }); } }); }

  { const st = L('l4') - 0.08; const o = { id: 'S04', at: st, light: true, note: 'paper world: together' };
    add({ ...o, draw(lt, d, t) { bd(t, o); horizon(800, t);
      props.telescope(1560, 800, 1.5, at(lt, 0.1)); icons.globe(960, 300, 1.3, at(lt, 0.2), t, { face: 'happy', shine: true });
      crowd(820, 800, 1.55, at(lt, 0.15, 1.4), t, [{ dx: -260, ...cast('winner') }, { dx: -90, ...cast('wheelchair') }, { dx: 90, ...cast('party') }, { dx: 250, ...cast('walker') }]); } }); }

  return { shots: S, cues: [{ t: 0.3, type: 'pop', gain: 0.4 }, { t: +(L('l2') + 0.1).toFixed(3), type: 'whoosh', gain: 0.3 }, { t: +(L('l3') + 0.1).toFixed(3), type: 'pop', gain: 0.4 }, { t: +(L('l4') + 0.1).toFixed(3), type: 'slide', gain: 0.3 }] };
}
