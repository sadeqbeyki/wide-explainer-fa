// Demo of the settings (drawn by the quill) and of the icon colour rule.
import { clamp } from './core/lib.js';
import { L } from './core/timing.js';
import { bg } from './core/world.js';
import { person, ground } from './core/ink.js';
import { place } from './core/places.js';
import { icon } from './core/pack.js';

const at = (lt, t0, d = 1.4) => clamp((lt - t0) / d);
export function buildShots() {
  const S = [];
  const add = (id, st, note, draw) => S.push({ id, at: st, trans: 'mist', note, draw(lt, d, t) { bg(t, false); draw(lt, d, t); } });
  ['home', 'city', 'sea', 'forest'].forEach((name, i) => add('S0' + (i + 1), i ? L('l' + (i + 1)) - 0.08 : 0, name, (lt, d, t) => { place(name, at(lt, 0.1, Math.min(3.4, d * 0.7)), t); }));
  add('S05', L('l5') - 0.08, 'icons: natural colours, the accent for the subject, grey for support', (lt, d, t) => {
    ground(800, at(lt, 0));
    person(420, 800, 1.5, at(lt, 0.2), { pose: 'think', coat: 'amber', t });
    icon('question', 960, 380, 2, at(lt, 0.3), t, { float: true });                       // the subject: brick
    icon('leaf', 1330, 640, 1.2, at(lt, 0.8), t, { ground: false, dot: false });          // its own colour: green
    icon('bulb', 1610, 640, 1.2, at(lt, 1.0), t, { ground: false, dot: false });          // light: ochre
    icon('book-candle', 700, 640, 1.2, at(lt, 0.6), t, { ground: false, dot: false }); });
  const q = (id) => +(L(id) + 0.1).toFixed(3);
  return { shots: S, cues: [{ t: 0.3, type: 'slide', gain: 0.22 }, { t: q('l2'), type: 'slide', gain: 0.2 }, { t: q('l3'), type: 'whoosh', gain: 0.2 }, { t: q('l4'), type: 'slide', gain: 0.2 }, { t: q('l5'), type: 'pop', gain: 0.3 }] };
}
