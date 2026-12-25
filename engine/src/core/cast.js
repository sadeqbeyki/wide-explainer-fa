// cast.js - the cute little people of the wide kit (chibi proportions: big head, small body, a face, blinking and breathing).
//   figure(x, y, s, p, o)          one character. origin = feet centre, about 260 units tall at s = 1; p = draw-on 0..1; o.t = time (idle motion)
//   crowd(cx, cy, s, p, t, specs)  a group that hops in one after another, drawn back to front
// Original drawings in canvas code. Every colour comes from the style (tokens + THEME.cast for skin and hair). Pure functions of time.
// Options: see references/cast.md (pose, arms, outfit, cloth, hair, acc, item, face, skin, hairCol, beard, flip, focus).
import { ctx, clamp, eo, eob, TAU } from './lib.js';
import { T, lc } from './world.js';
import { THEME } from '../theme.js';
import { mix, part, fillP, line, path as P, tr } from './soft.js';

const C = THEME.cast || {};
export const SKIN = C.skin || [mix(T.cream, T.ink, 0.04), mix(T.cream, T.ink, 0.16), mix(T.cream, T.ink, 0.34), mix(T.cream, T.ink, 0.52)];
export const HAIR = C.hair || [mix(T.ink, T.cream, 0.12), mix(T.ink, T.cream, 0.28), mix(T.ink, T.cream, 0.46), mix(T.ink, T.cream, 0.82)];
const skinOf = (v) => (typeof v === 'string' ? v : SKIN[(v ?? 0) % SKIN.length]);
const hairOf = (v) => (typeof v === 'string' ? v : HAIR[(v ?? 0) % HAIR.length]);
/** clothing colours (tint specs made from the style's tokens) */
export const CLOTH = { amber: 'amber:.82', old: 'amberD:.66', mist: 'mist:.55', slate: 'slate:1', fog: 'fog:.72', brick: 'brick:.78', paper: 'paper:.85', aqua: 'aqua:.68', rose: 'rose:.72' };

export const POSES = ['stand', 'sit', 'walk', 'wheel'];
export const FACES = ['smile', 'happy', 'wow', 'sad', 'think', 'calm', 'wink', 'none'];
export const OUTFITS = ['tee', 'hoodie', 'coat', 'suit', 'dress'];
export const HAIRS = ['none', 'short', 'bun', 'long', 'ponytail', 'pigtails', 'curly', 'afro', 'cap', 'beanie', 'kufi', 'hijab'];
export const ITEMS = ['book', 'tablet', 'laptop', 'clipboard', 'flask', 'magnifier', 'heart', 'mug', 'mic', 'balloon'];
// arms: [elbow x, elbow y, hand x, hand y] of the RIGHT arm (the left one is mirrored); shoulder = (30, -112)
const ARMS = {
  stand: [46, -90, 50, -64], hips: [60, -88, 38, -68], cross: [44, -80, -10, -82], hold: [46, -80, 20, -76], wave: [62, -104, 80, -142],
  point: [62, -108, 96, -116], think: [50, -80, 24, -115], up: [62, -120, 82, -154], walk: [52, -94, 66, -76], shrug: [52, -84, 76, -98],
};
export const ARM_NAMES = Object.keys(ARMS);

const capsule = (ax, ay, bx, by, w) => () => { const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy); ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(-dx, dy)); ctx.beginPath(); ctx.roundRect(-w / 2, -w / 2, w, len + w, w / 2); ctx.restore(); };
const oval = (x, y, rx, ry, a0 = 0, a1 = TAU) => P(() => ctx.ellipse(x, y, rx, ry, 0, a0, a1));
const solid = (fn, col, a = 1) => { ctx.save(); ctx.globalAlpha *= a; fn(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
const stroke = (fn, col, w) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; fn(); ctx.stroke(); ctx.restore(); };
const HY = -178, RX = 62, RY = 57;   // head centre and radii

/** the face: big shiny eyes set low, blush and a small mouth. kind: FACES. blinks on its own */
export function face(kind, t = 0, ph = 0, a = 1, y = HY, k = 1, look = 0, onDark = false) {
  if (kind === 'none' || a <= 0) return; const ink = onDark ? lc(T.fog) : T.ink, shine = onDark ? lc(T.night) : T.cream, rose = T.rose;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(look * 7, y); ctx.scale(k, k);
  for (const sx of [-1, 1]) solid(oval(sx * 37, 19, 11.5, 7), rose, 0.55);
  const blink = ((t + ph * 0.83) % 3.6) < 0.13;
  for (const sx of [-1, 1]) {
    const ex = sx * 23, ey = 4 + (kind === 'think' ? -4 : 0);
    if (kind === 'happy') stroke(P(() => ctx.arc(ex, ey + 4, 9, Math.PI * 1.1, Math.PI * 1.9)), ink, 5);
    else if (kind === 'calm' || (kind === 'wink' && sx > 0) || (blink && kind !== 'wow')) stroke(P(() => ctx.arc(ex, ey - 4, 9, Math.PI * 0.15, Math.PI * 0.85)), ink, 5);
    else {
      const rx = kind === 'wow' ? 10 : 8, ry = kind === 'wow' ? 12 : 10.5;
      solid(oval(ex, ey, rx, ry), ink);
      const dx = kind === 'think' ? 2 : 0, dy = kind === 'think' ? -2 : 0;
      solid(oval(ex + 2.8 + dx, ey - 4 + dy, 3.4, 3.4), shine); solid(oval(ex - 2.6 + dx, ey + 4 + dy, 1.7, 1.7), shine);
    }
    if (kind === 'sad') stroke(P(() => { ctx.moveTo(ex - 9 * sx, ey - 18); ctx.lineTo(ex + 7 * sx, ey - 13); }), ink, 4);
  }
  if (kind === 'happy') { solid(P(() => { ctx.moveTo(-13, 18); ctx.quadraticCurveTo(0, 16, 13, 18); ctx.quadraticCurveTo(9, 36, 0, 36); ctx.quadraticCurveTo(-9, 36, -13, 18); }), ink); solid(oval(0, 31, 7, 4), rose); }
  else if (kind === 'wow') solid(oval(0, 27, 7, 9), ink);
  else if (kind === 'sad') stroke(P(() => ctx.arc(0, 34, 10, Math.PI * 1.2, Math.PI * 1.8)), ink, 4.5);
  else if (kind === 'think') stroke(P(() => { ctx.moveTo(2, 25); ctx.quadraticCurveTo(8, 22, 14, 24); }), ink, 4.5);
  else stroke(P(() => ctx.arc(0, 17, 10, Math.PI * 0.18, Math.PI * 0.82)), ink, 4.5);
  ctx.restore();
}

/** one character. o: { pose, arms, outfit, cloth, pants, hair, hairCol, hijabCol, skin, face, look (-1..1), beard, acc: ['glasses','backpack','tie','scarf','cane','drape','bow'], item, flip, focus, line, t, ph } */
export function figure(x, y, s, p = 1, o = {}) {
  if (p <= 0) return;
  const col = o.line || (o.focus ? T.amber : T.fog), cloth = o.cloth || CLOTH.mist, pants = o.pants || 'slate:.9', pose = o.pose || 'stand', t = o.t || 0, ph = o.ph || 0;
  const sit = pose === 'sit', wheel = pose === 'wheel', walk = pose === 'walk', outfit = o.outfit || 'tee', acc = o.acc || [], hair = o.hair ?? 'short';
  const SK = skinOf(o.skin), HC = hairOf(o.hairCol), armsName = o.arms || (sit || wheel ? 'hold' : walk ? 'walk' : 'stand'), A = ARMS[armsName] || ARMS.stand;
  const bob = Math.sin(t * 2.2 + ph) * 2.2, drop = sit ? 24 : 0, W2 = 3.4, dress = outfit === 'dress' && !sit && !wheel;
  const sleeve = outfit === 'coat' ? CLOTH.paper : cloth;
  tr(x, y, s, () => {
    if (o.flip) ctx.scale(-1, 1);
    fillP(oval(0, 2, sit ? 80 : wheel ? 86 : 52, 10), 'slate:.55', p);
    // ── legs, seat ──
    const shoe = (sx, sy) => part(oval(sx, sy, 18, 10), 'amberD:.7', col, 2.8, p, 90);
    if (wheel) {
      for (const sx of [-58, 58]) { part(oval(sx, -44, 15, 46), 'night:1', col, W2, p, 260); line(oval(sx, -44, 7, 30), T.amber, 2.4, p, 180, 0.9); }
      part(P(() => ctx.roundRect(-48, -46, 96, 13, 7)), 'slate:1', col, 3, p, 240);
      for (const sx of [-17, 17]) { part(capsule(sx, -40, sx, -14, 22), pants, col, W2, p, 160); shoe(sx, -7); }
    } else if (sit) {
      for (const sx of [-1, 1]) { part(capsule(sx * 16, -26, sx * 56, -12, 26), pants, col, W2, p, 200); shoe(sx * 68, -11); }
    } else {
      const sw = walk ? 20 : 0, dy = walk ? Math.sin(t * 6 + ph) * 4 : 0;
      for (const sx of [-1, 1]) { const fx = sx * (15 + sw); if (!dress) part(capsule(sx * 15, -50, fx, -16, 24), pants, col, W2, p, 160); shoe(fx + (walk ? sx * 3 : 0), -8 + (sx > 0 ? Math.min(0, dy) : Math.min(0, -dy))); }
    }
    ctx.save(); ctx.translate(0, drop + bob);
    // ── behind the body ──
    if (acc.includes('backpack')) part(P(() => ctx.roundRect(-58, -112, 30, 58, 14)), 'amberD:.8', T.amber, 3, p, 220);
    ctx.save(); headPose();
    if (hair === 'long') part(P(() => ctx.roundRect(-70, HY - 40, 140, 112, [60, 60, 34, 34])), HC, col, 3, p, 520);
    if (hair === 'afro') part(oval(0, HY - 12, 80, 74), HC, col, 3.2, p, 520);
    if (hair === 'ponytail') part(P(() => { ctx.moveTo(40, HY - 34); ctx.quadraticCurveTo(106, HY - 26, 82, HY + 44 + bob * 1.5); ctx.quadraticCurveTo(62, HY + 20, 50, HY - 4); ctx.closePath(); }), HC, col, 3, p, 280);
    if (hair === 'pigtails') for (const sx of [-1, 1]) part(oval(sx * 70, HY + 8 + bob * 0.8, 19, 26), HC, col, 3, p, 150);
    if (hair === 'hijab') part(P(() => { ctx.moveTo(-70, HY + 4); ctx.ellipse(0, HY, 70, 68, 0, Math.PI, TAU); ctx.quadraticCurveTo(72, HY + 48, 58, -96); ctx.quadraticCurveTo(0, -76, -58, -96); ctx.quadraticCurveTo(-72, HY + 48, -70, HY + 4); }), o.hijabCol || CLOTH.rose, col, 3.4, p, 600);
    ctx.restore();
    // ── torso ──
    if (dress) {
      part(P(() => { ctx.moveTo(-30, -108); ctx.quadraticCurveTo(-28, -128, 0, -128); ctx.quadraticCurveTo(28, -128, 30, -108); ctx.lineTo(56, -30); ctx.quadraticCurveTo(0, -12, -56, -30); ctx.closePath(); }), cloth, col, W2, p, 420);
      if (acc.includes('drape')) part(P(() => { ctx.moveTo(-28, -118); ctx.lineTo(-6, -126); ctx.lineTo(46, -52); ctx.lineTo(18, -34); ctx.closePath(); }), 'amberD:.8', T.amberD, 2.6, p, 240);
    } else {
      const bottom = outfit === 'coat' && !sit && !wheel ? -26 : -40;
      part(P(() => { ctx.moveTo(-32, -106); ctx.quadraticCurveTo(-32, -128, 0, -128); ctx.quadraticCurveTo(32, -128, 32, -106); ctx.lineTo(39, bottom - 8); ctx.quadraticCurveTo(40, bottom, 28, bottom); ctx.lineTo(-28, bottom); ctx.quadraticCurveTo(-40, bottom, -39, bottom - 8); ctx.closePath(); }), sleeve, col, W2, p, 380);
      if (outfit === 'coat') line(P(() => { ctx.moveTo(0, -102); ctx.lineTo(0, bottom); ctx.moveTo(-15, -126); ctx.lineTo(0, -102); ctx.lineTo(15, -126); ctx.moveTo(14, -62); ctx.lineTo(28, -62); }), col, 2.4, p, 200, 0.85);
      if (outfit === 'suit') { part(P(() => { ctx.moveTo(-15, -126); ctx.lineTo(0, -92); ctx.lineTo(15, -126); ctx.closePath(); }), 'cream:.95', col, 2.2, p, 120); line(P(() => { ctx.moveTo(0, -92); ctx.lineTo(0, -46); }), col, 2.2, p, 60, 0.8); }
      if (outfit === 'hoodie') line(P(() => { ctx.moveTo(-9, -116); ctx.lineTo(-10, -92); ctx.moveTo(9, -116); ctx.lineTo(10, -92); ctx.moveTo(-22, -56); ctx.quadraticCurveTo(0, -74, 22, -56); }), col, 2.6, p, 160, 0.9);
      if (outfit === 'tee') solid(P(() => ctx.arc(0, -84, 6, 0, TAU)), lc(T.fog), 0.5 * clamp(p * 2 - 1));
    }
    if (acc.includes('tie')) part(P(() => { ctx.moveTo(0, -116); ctx.lineTo(-7, -102); ctx.lineTo(0, -64); ctx.lineTo(7, -102); ctx.closePath(); }), 'amber:.85', T.amber, 2.2, p, 140);
    // ── head ──
    ctx.save(); headPose();
    const fr = hair === 'hijab' ? [50, 48, HY + 6] : [RX, RY, HY];
    part(oval(0, fr[2], fr[0], fr[1]), SK, col, W2, p, 400);
    if (o.beard) part(P(() => { ctx.moveTo(-52, HY + 14); ctx.quadraticCurveTo(-48, HY + 78, 0, HY + 80); ctx.quadraticCurveTo(48, HY + 78, 52, HY + 14); ctx.quadraticCurveTo(26, HY + 40, 0, HY + 16); ctx.quadraticCurveTo(-26, HY + 40, -52, HY + 14); }), HC, col, 2.6, p, 320);
    face(o.face || C.face || 'smile', t, ph, clamp((p - 0.55) / 0.35), fr[2] - (hair === 'hijab' ? 2 : 0), hair === 'hijab' ? 0.9 : 1, o.look || 0);
    frontHair();
    if (acc.includes('glasses')) line(P(() => { ctx.arc(-23, HY + 5, 17, 0, TAU); ctx.moveTo(40, HY + 5); ctx.arc(23, HY + 5, 17, 0, TAU); ctx.moveTo(-6, HY + 3); ctx.lineTo(6, HY + 3); }), T.amber, 3, p, 260);
    if (acc.includes('bow')) for (const sx of [-1, 1]) part(P(() => { ctx.moveTo(34, HY - 50); ctx.quadraticCurveTo(34 + sx * 28, HY - 72, 34 + sx * 26, HY - 48); ctx.quadraticCurveTo(34 + sx * 24, HY - 34, 34, HY - 50); }), 'rose:.95', T.rose, 2.4, p, 100);
    ctx.restore();
    if (acc.includes('scarf')) { part(P(() => ctx.roundRect(-36, -131, 72, 19, 10)), CLOTH.brick, T.brick, 2.8, p, 200); part(P(() => ctx.roundRect(10, -116, 17, 40, 7)), CLOTH.brick, T.brick, 2.6, p, 120); }
    // ── things held against the body (behind the hands) ──
    if (o.item === 'book') part(P(() => { ctx.moveTo(0, -92); ctx.quadraticCurveTo(-18, -104, -34, -96); ctx.lineTo(-34, -60); ctx.quadraticCurveTo(-18, -68, 0, -56); ctx.quadraticCurveTo(18, -68, 34, -60); ctx.lineTo(34, -96); ctx.quadraticCurveTo(18, -104, 0, -92); ctx.lineTo(0, -56); }), 'cream:.95', T.amber, 3, p, 320);
    if (o.item === 'tablet') { part(P(() => ctx.roundRect(-29, -100, 58, 42, 8)), 'slate:1', T.mist, 3, p, 220); fillP(P(() => ctx.roundRect(-22, -94, 44, 30, 4)), 'amber:.45', p); }
    if (o.item === 'laptop') { part(P(() => { ctx.moveTo(-36, -50); ctx.lineTo(-30, -96); ctx.lineTo(30, -96); ctx.lineTo(36, -50); ctx.closePath(); }), 'slate:1', T.mist, 3, p, 240); solid(oval(0, -73, 7, 7), T.amber, clamp(p * 2 - 1)); line(P(() => ctx.roundRect(-44, -50, 88, 9, 4)), T.mist, 2.8, p, 220); }
    // ── arms and hands ──
    const hands = [];
    for (const side of [-1, 1]) {
      let [ex, ey, hx, hy] = A;
      if (side < 0 && ['wave', 'point', 'think'].includes(armsName)) [ex, ey, hx, hy] = armsName === 'think' ? [48, -76, 8, -74] : ARMS.stand;
      if (side < 0 && armsName === 'walk') [ex, ey, hx, hy] = [40, -86, 34, -62];
      if (side < 0 && armsName === 'cross') { ey += 8; hy -= 4; }
      if (side > 0 && armsName === 'wave') { hx += Math.sin(t * 8 + ph) * 9; hy += Math.abs(Math.sin(t * 8 + ph)) * 3; }
      if (side > 0 && armsName === 'up') { hy += Math.sin(t * 7 + ph) * 4; } if (side < 0 && armsName === 'up') { hy -= Math.sin(t * 7 + ph) * 4; }
      const jx = side * 29, jy = -110; ex *= side; hx *= side; hands.push([hx, hy]);
      part(capsule(jx, jy, ex, ey, 19), sleeve, col, 3, p, 140); part(capsule(ex, ey, hx, hy, 18), sleeve, col, 3, p, 140);
      fillP(capsule(jx, jy, ex, ey, 15), sleeve, p);   // hide the seam at the elbow
      part(oval(hx, hy, 11.5, 11.5), SK, col, 2.6, p, 80);
    }
    // ── things in the right hand ──
    const [hx, hy] = hands[1];
    if (o.item === 'clipboard') { part(P(() => ctx.roundRect(hx - 8, hy - 38, 38, 50, 6)), 'cream:.95', T.amber, 3, p, 200); stroke(P(() => { for (let i = 0; i < 3; i++) { ctx.moveTo(hx, hy - 24 + i * 11); ctx.lineTo(hx + 22 - i * 4, hy - 24 + i * 11); } }), T.amberD, 3); }
    if (o.item === 'flask') { const f = P(() => { ctx.moveTo(hx - 8, hy - 46); ctx.lineTo(hx + 8, hy - 46); ctx.lineTo(hx + 8, hy - 30); ctx.lineTo(hx + 23, hy - 4); ctx.quadraticCurveTo(hx + 25, hy + 6, hx + 14, hy + 6); ctx.lineTo(hx - 14, hy + 6); ctx.quadraticCurveTo(hx - 25, hy + 6, hx - 23, hy - 4); ctx.lineTo(hx - 8, hy - 30); ctx.closePath(); }); part(f, 'fog:.22', T.fog, 3, p, 220); fillP(P(() => { ctx.moveTo(hx - 14, hy - 17); ctx.lineTo(hx + 14, hy - 17); ctx.lineTo(hx + 20, hy + 2); ctx.lineTo(hx - 20, hy + 2); ctx.closePath(); }), 'aqua:.8', p); }
    if (o.item === 'magnifier') { fillP(oval(hx + 20, hy - 24, 22, 22), 'aqua:.28', p); line(P(() => { ctx.arc(hx + 20, hy - 24, 24, 0, TAU); ctx.moveTo(hx + 5, hy - 6); ctx.lineTo(hx - 6, hy + 8); }), T.amber, 4, p, 240); }
    if (o.item === 'heart') { const k = 1 + 0.07 * Math.sin(t * 5 + ph); tr(hx + 8, hy - 26, k, () => part(P(() => { ctx.moveTo(0, 20); ctx.bezierCurveTo(-42, -8, -20, -34, 0, -13); ctx.bezierCurveTo(20, -34, 42, -8, 0, 20); }), 'rose:.95', T.rose, 3, p, 180)); }
    if (o.item === 'mug') { part(P(() => ctx.roundRect(hx - 13, hy - 30, 28, 30, [4, 4, 10, 10])), 'aqua:.75', T.fog, 2.8, p, 140); line(P(() => ctx.arc(hx + 16, hy - 16, 8, -1.4, 1.4)), T.fog, 2.8, p, 40); for (const dx of [-4, 7]) line(P(() => { ctx.moveTo(hx + dx, hy - 36); ctx.quadraticCurveTo(hx + dx + 7 * Math.sin(t * 3 + dx), hy - 46, hx + dx, hy - 56); }), T.mist, 2.2, p, 40, 0.7); }
    if (o.item === 'mic') { part(P(() => ctx.roundRect(hx - 6, hy - 12, 12, 30, 5)), 'slate:1', T.mist, 2.6, p, 90); part(oval(hx, hy - 24, 13, 15), 'mist:.7', T.fog, 2.8, p, 90); }
    if (o.item === 'balloon') { const bx = hx + 26 + Math.sin(t * 1.4 + ph) * 7, by = hy - 158; line(P(() => { ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 40, hy - 70, bx, by + 40); }), T.mist, 2, p, 200, 0.8); part(oval(bx, by, 31, 38), 'rose:.9', T.rose, 3, p, 240); line(P(() => ctx.ellipse(bx - 10, by - 12, 9, 13, 0.5, Math.PI, Math.PI * 1.6)), T.cream, 3, p, 30); }
    if (acc.includes('cane')) line(P(() => { ctx.moveTo(hx + 2, hy + 4); ctx.lineTo(hx + 8, -12 - bob - drop); ctx.moveTo(hx + 2, hy + 4); ctx.quadraticCurveTo(hx + 2, hy - 18, hx - 14, hy - 10); }), T.amberD, 4.5, p, 160);
    ctx.restore();
  });

  function headPose() { const tilt = (o.tilt ?? (o.face === 'think' || o.arms === 'think' ? 0.07 : 0)) + Math.sin(t * 1.1 + ph * 1.7) * 0.028; ctx.translate(0, -124); ctx.rotate(tilt); ctx.translate(0, 124); }
  function frontHair() {
    const top = (fringe) => P(() => { ctx.moveTo(-RX - 2, HY - 2); ctx.ellipse(0, HY - 2, RX + 2, RY + 5, 0, Math.PI, TAU); fringe(); ctx.closePath(); });
    if (hair === 'short') part(top(() => { ctx.quadraticCurveTo(46, HY - 8, 30, HY - 30); ctx.quadraticCurveTo(2, HY - 12, -30, HY - 26); ctx.quadraticCurveTo(-52, HY - 20, -RX - 2, HY - 2); }), HC, col, 3, p, 420);
    if (hair === 'bun') part(oval(0, HY - 70, 24, 21), HC, col, 3, p, 150);
    if (['bun', 'long', 'ponytail', 'pigtails'].includes(hair)) part(top(() => { ctx.quadraticCurveTo(40, HY - 14, 14, HY - 40); ctx.quadraticCurveTo(-16, HY - 6, -RX - 2, HY - 2); }), HC, col, 3, p, 420);
    if (hair === 'curly' || hair === 'afro') for (let i = 0; i < 6; i++) { const a = Math.PI * (1.13 + i * 0.148); part(oval(Math.cos(a) * (RX - 3), HY + Math.sin(a) * (RY - 2), 20, 19), HC, col, 2.6, p, 130); }
    if (hair === 'cap') { part(P(() => { ctx.ellipse(0, HY - 16, RX + 3, RY - 8, 0, Math.PI, TAU); ctx.closePath(); }), CLOTH.amber, T.amber, 3.2, p, 340); part(oval(34, HY - 17, 46, 9), CLOTH.amber, T.amber, 3, p, 240); part(oval(0, HY - 66, 8, 6), CLOTH.paper, T.amber, 2.4, p, 40); }
    if (hair === 'beanie') { part(P(() => { ctx.ellipse(0, HY - 22, RX + 2, RY - 4, 0, Math.PI, TAU); ctx.closePath(); }), CLOTH.brick, T.brick, 3.2, p, 340); part(P(() => ctx.roundRect(-RX - 5, HY - 34, (RX + 5) * 2, 19, 9)), CLOTH.paper, col, 2.8, p, 300); part(oval(0, HY - 76, 14, 14), CLOTH.paper, col, 2.6, p, 90); }
    if (hair === 'kufi') part(P(() => { ctx.moveTo(-44, HY - 40); ctx.quadraticCurveTo(-36, HY - 80, 0, HY - 80); ctx.quadraticCurveTo(36, HY - 80, 44, HY - 40); ctx.quadraticCurveTo(0, HY - 52, -44, HY - 40); }), CLOTH.paper, col, 3, p, 260);
  }
}

/** a group. specs: [{ dx, dy, sc, ...figure options }] (a child: sc 0.66). Drawn back to front, hopping in one after another; skins vary unless given */
export function crowd(cx, cy, s, p, t, specs) {
  const n = specs.length, order = specs.map((o, i) => [o, i]).sort((a, b) => (a[0].dy || 0) - (b[0].dy || 0) || a[1] - b[1]);
  order.forEach(([o, i]) => {
    const pi = clamp(p * (n + 1.2) - i, 0, 1); if (pi <= 0) return;
    figure(cx + (o.dx || 0) * s, cy + (o.dy || 0) * s + (1 - eo(pi)) * 34, s * (o.sc || 1) * (0.82 + 0.18 * eob(pi)), pi, { skin: i, ...o, t, ph: o.ph ?? i * 1.7 });
  });
}
