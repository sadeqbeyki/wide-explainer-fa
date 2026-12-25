// Demo of the style Paper & Ink: five quiet beats, one idea each, lots of empty paper.
import { clamp, eio } from './core/lib.js';
import { L } from './core/timing.js';
import { bg } from './core/world.js';
import { twoTone } from './core/wide.js';
import { ink, person, ground } from './core/ink.js';

const at = (lt, t0, d = 1.4) => clamp((lt - t0) / d);
export function buildShots() {
  const S = [];
  const add = (id, st, note, draw, o = {}) => S.push({ id, at: st, trans: 'mist', note, ...o, draw(lt, d, t) { bg(t, !!o.light, o.tint || null); draw(lt, d, t); } });
  add('S01', 0, 'one person alone in a great circle', (lt, d, t) => {
    ink.enso(960, 460, 1.25, at(lt, 0.1, 2), t);
    const k = clamp(lt / d); person(820 + 200 * k, 758, 0.75, at(lt, 0.8), { silhouette: true, t });
    ink.sun(1620, 230, 0.8, at(lt, 1.2), t);
    twoTone('گاهی', 'تنها', 1760, 620, 80, lt - 0.6, { ruleW: 220 }); });
  add('S02', L('l2') - 0.08, 'the iceberg', (lt, d, t) => {
    ink.iceberg(960, 640, 1.55, at(lt, 0.05, 2), t);
    person(560, 405, 0.5, at(lt, 1), { silhouette: true, t }); ink.birds(1500, 210, 0.8, at(lt, 1.2), t); });
  add('S03', L('l3') - 0.08, 'a crowd, one in red', (lt, d, t) => {
    ink.city(960, 540, 1.05, at(lt, 0, 1.8), t);
    ink.crowd(960, 810, 1.55, at(lt, 0.5, 1.8), t, { n: 26, one: 13 }); });
  add('S04', L('l4') - 0.08, 'a puppet and its threads', (lt, d, t) => {
    ground(820, at(lt, 0));
    ink.puppet(960, 820, 1.7, at(lt, 0.1, 2), t); ink.throne(420, 820, 1.2, at(lt, 0.8), t); ink.megaphone(1500, 640, 1.1, at(lt, 1.2), t); });
  add('S05', L('l5') - 0.08, 'a door opens', (lt, d, t) => {
    ground(820, at(lt, 0));
    ink.door(1100, 820, 1.8, at(lt, 0.1), t, { open: eio(clamp((lt - 1.2) / 1.6)) });
    person(600 + 150 * clamp(lt / d), 820, 1.35, at(lt, 0.4), { pose: 'walk', coat: 'amber', hair: 'long', t });
    ink.tree(1600, 820, 1.5, at(lt, 0.3, 2), t); });
  const q = (id) => +(L(id) + 0.1).toFixed(3);
  return { shots: S, cues: [{ t: 0.3, type: 'slide', gain: 0.25 }, { t: q('l2'), type: 'whoosh', gain: 0.22 }, { t: q('l4'), type: 'whoosh', gain: 0.22 }, { t: q('l5'), type: 'pop', gain: 0.3 }] };
}
