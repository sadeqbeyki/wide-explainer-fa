// "Meh" (fog) people: the Toolemi character. The head is a puff of fog with two eyes; the eyes show where attention goes.
// (x, y) = feet, s = 1 is about 280 px tall. o.wear = role clothes, o.pose = 'rest'|'raise'|'point'|'think'|'walk', o.prop = 'lens'|'phone'|null,
// o.mood = 'calm'|'wow'|'think'|'focus', o.look = [-1..1, -1..1], o.flip, o.t. Tools are always in the accent colour, never the body colour.
import { ctx, TAU, clamp } from '../core/lib.js';
import { T, text } from '../core/world.js';

const dot = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const path = (col, w, fn, fill) => { ctx.beginPath(); fn(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } };
const line = (col, w, ...pts) => path(col, w, () => { ctx.moveTo(...pts[0]); pts.slice(1).forEach((q) => ctx.lineTo(...q)); });
const PUFF = [[-42, 8, 28], [-28, -26, 31], [8, -40, 35], [40, -18, 29], [42, 14, 25], [8, 24, 36], [-24, 24, 27]];
const TOP = -156;
// torso: shoulder half-width, hem half-width, hem height. The sides are straight, so arms can start exactly on the outline.
const CUT = { coat: [26, 48, -46], dress: [24, 52, -50], shirt: [28, 33, -88] };
const WEAR = {
  host: 'coat', doctor: 'coat', researcher: 'coat', woman: 'dress', nurse: 'dress', man: 'shirt', police: 'shirt', player: 'shirt',
};

export function mehPerson(x, y, s = 1, p = 1, o = {}) {
  const k = clamp(p); if (k <= 0) return;
  const ink = T.fog, paper = T.night, red = T.amber, grey = T.mist, t = o.t || 0, look = o.look || [0, 0], mood = o.mood || 'calm';
  const wear = o.wear || 'host', pose = o.pose || (mood === 'think' ? 'think' : 'rest');
  const [sw, hw, hem] = CUT[WEAR[wear] || 'coat'];
  const edge = (yy) => sw + (hw - sw) * ((yy - TOP) / (hem - TOP));
  const cloth = wear === 'police' ? ink : wear === 'player' || wear === 'nurse' ? grey : paper;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);

  // legs (start under the hem) and shoes
  const step = pose === 'walk' ? Math.sin(t * 5) * 12 : 0;
  for (const d of [-1, 1]) { const fx = d * 19 + d * step; line(ink, wear === 'police' || wear === 'man' ? 11 : 6, [d * 15, hem - 4], [fx, -4]); line(ink, 8, [fx, -3], [fx + d * 11, -3]); }
  if (wear === 'player') path(ink, 4.5, () => { ctx.moveTo(-33, -92); ctx.lineTo(33, -92); ctx.lineTo(36, -56); ctx.lineTo(6, -56); ctx.lineTo(0, -74); ctx.lineTo(-6, -56); ctx.lineTo(-36, -56); ctx.closePath(); }, ink);

  // arms: a sleeve (outline + cloth) and a hand. Arms that leave the body are drawn behind it, so no stub shows.
  const arm = (from, via, hand) => {
    path(ink, 15, () => { ctx.moveTo(...from); ctx.quadraticCurveTo(...via, ...hand); });
    path(cloth, 6, () => { ctx.moveTo(...from); ctx.quadraticCurveTo(...via, ...hand); });
    path(ink, 3.5, () => { ctx.arc(...hand, 9, 0, TAU); }, paper);
  };
  const root = (d) => [d * (edge(-140) - 10), -140];
  const rest = (d) => arm(root(d), [d * (edge(-120) + 30), -122], [d * (edge(-86) + 17), -82]);
  let held = null;
  if (pose === 'raise') { arm(root(-1), [-78, -140], [-86, -212]); arm(root(1), [78, -140], [86, -212]); }
  else {
    rest(-1);
    if (o.prop) { held = [72, -138]; arm(root(1), [70, -108], held); }
    else if (pose === 'point') arm(root(1), [62, -140], [100, -150]);
    else if (pose !== 'think') rest(1);
  }

  // torso
  path(ink, 4.5, () => { ctx.moveTo(-sw, TOP); ctx.lineTo(sw, TOP); ctx.lineTo(hw, hem); ctx.quadraticCurveTo(0, hem + 10, -hw, hem); ctx.closePath(); }, cloth);
  if (wear === 'host' || wear === 'doctor' || wear === 'researcher') { line(ink, 2.5, [-12, TOP + 2], [2, -118], [14, TOP + 2]); line(ink, 2.5, [2, -118], [1, hem + 2]); }
  if (wear === 'doctor') { path(red, 5, () => { ctx.moveTo(-17, TOP + 1); ctx.bezierCurveTo(-30, -112, 4, -100, 10, -112); }); path(red, 4, () => { ctx.arc(15, -110, 7, 0, TAU); }, paper); line(ink, 2.5, [19, -92], [34, -92], [33, -74], [21, -74], [19, -92]); }
  if (wear === 'researcher') { line(red, 5, [22, -136], [25, -116]); line(ink, 3, [15, -120], [33, -122]); }
  if (wear === 'man') { line(ink, 3, [-11, TOP], [0, -142], [11, TOP]); line(ink, 3, [0, -142], [0, -90]); for (const by of [-128, -112]) dot(6, by, 3, ink); line(ink, 5, [-33, -90], [33, -90]); }
  if (wear === 'woman') { line(ink, 4, [-30, -108], [30, -108]); path(ink, 2.5, () => { ctx.arc(0, TOP, 12, 0, Math.PI); }); }
  if (wear === 'nurse') { line(paper, 6, [-14, TOP + 3], [0, -134], [14, TOP + 3]); path(ink, 2.5, () => { ctx.roundRect(8, -122, 18, 22, 3); }, paper); path(red, 1, () => { ctx.moveTo(17, -104); ctx.bezierCurveTo(5, -113, 11, -121, 17, -114); ctx.bezierCurveTo(23, -121, 29, -113, 17, -104); }, red); }
  if (wear === 'police') { path(red, 2.5, () => { ctx.moveTo(9, -138); ctx.lineTo(24, -138); ctx.lineTo(22, -122); ctx.lineTo(16.5, -116); ctx.lineTo(11, -122); ctx.closePath(); }, red); line(grey, 7, [-32, -94], [32, -94]); line(paper, 3, [0, -152], [0, -100]); }
  if (wear === 'player') { line(ink, 4, [-12, TOP + 2], [0, -143], [12, TOP + 2]); text(String(o.num || 7), 0, -118, 32, { f: 'num', col: ink }); }
  if (pose === 'think') arm([edge(-126) - 3, -126], [66, -130], [20, -170]);

  // head: outline first, then the fill hides the inner lines
  const puffs = PUFF.map(([px, py, r], i) => [px + Math.sin(t * 1.1 + i) * 2, -228 + py + Math.cos(t * 0.9 + i * 2) * 1.6, r]);
  line(ink, 5, [0, TOP], [0, -172]);
  // one union fill, then only the outer arcs, so no inner lines show when the character is faded
  ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); } ctx.fillStyle = paper; ctx.fill();
  path(ink, 4, () => { puffs.forEach(([px, py, r], i) => { let on = false; for (let n = 0; n <= 90; n++) { const a = (n / 90) * TAU, qx = px + Math.cos(a) * r, qy = py + Math.sin(a) * r; if (puffs.some(([ox, oy, or], j) => j !== i && Math.hypot(qx - ox, qy - oy) < or - 0.2)) { on = false; continue; } if (on) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); on = true; } }); });
  ctx.globalAlpha *= 0.6;
  path(ink, 3, () => { ctx.moveTo(-72, -226); ctx.quadraticCurveTo(-90, -230 + Math.sin(t) * 4, -106, -222); });
  path(ink, 3, () => { ctx.moveTo(-68, -204); ctx.quadraticCurveTo(-80, -200, -88, -204); });
  ctx.globalAlpha /= 0.6;
  const ex = look[0] * 13, ey = -228 + look[1] * 10, r = mood === 'wow' ? 10 : 7;
  for (const d of [-1, 1]) {
    if (mood === 'focus') line(ink, 4.5, [d * 18 + ex - 9, ey], [d * 18 + ex + 9, ey]);
    dot(d * 18 + ex, ey + (mood === 'focus' ? 5 : 0), mood === 'focus' ? 4.5 : r, ink);
    if (mood === 'wow') dot(d * 18 + ex + 3, ey - 3, 3, paper);
    if (wear === 'woman' || wear === 'nurse') line(ink, 3, [d * 24 + ex, ey - 6], [d * 31 + ex, ey - 13]);
  }
  if (mood === 'wow') path(ink, 4, () => { ctx.arc(ex, ey + 24, 6, 0, TAU); });

  // things on the head and neck
  const cap = (fill, top) => path(ink, 4.5, () => { ctx.moveTo(-36, -276); ctx.lineTo(-30, top); ctx.quadraticCurveTo(8, top - 14, 46, top); ctx.lineTo(50, -276); ctx.closePath(); }, fill);
  if (wear === 'police') { cap(ink, -306); line(ink, 9, [-40, -274], [62, -274]); dot(8, -292, 7, red); }
  if (wear === 'nurse') { cap(paper, -298); line(red, 6, [-30, -283], [44, -283]); }
  if (wear === 'woman') { for (const d of [-1, 1]) path(red, 2, () => { ctx.moveTo(34, -270); ctx.lineTo(34 + d * 22, -282); ctx.lineTo(34 + d * 22, -256); ctx.closePath(); }, red); dot(34, -270, 6, red); }
  if (wear === 'host') { path(red, 13, () => { ctx.moveTo(-24, TOP - 3); ctx.quadraticCurveTo(0, TOP + 8, 24, TOP - 3); }); path(red, 10, () => { ctx.moveTo(14, TOP + 4); ctx.quadraticCurveTo(28, -128, 22 + Math.sin(t * 2) * 5, -104); }); }

  // tools, drawn over the hand
  if (held && o.prop === 'lens') { line(red, 8, [70, -132], [82, -160]); path(red, 7, () => { ctx.arc(92, -184, 25, 0, TAU); }); path(ink, 3.5, () => { ctx.arc(...held, 9, 0, TAU); }, paper); }
  if (held && o.prop === 'phone') { path(ink, 3, () => { ctx.roundRect(62, -184, 32, 52, 7); }, red); dot(78, -175, 3, paper); path(ink, 3.5, () => { ctx.arc(...held, 9, 0, TAU); }, paper); }
  ctx.restore();
}
export const meta = { name: 'mehPerson', purpose: 'the Toolemi fog-headed character with role clothes; eyes show where attention goes', args: 'x, y, s, p, { wear, pose, prop, mood, look, flip, num, t }' };
