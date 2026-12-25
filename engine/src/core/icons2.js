// icons2.js - 27 science / knowledge icons in the wide style, with soft colour fills. Every icon: fn(x, y, s, p = 1, t = 0, o = {}),
// origin = centre, about 200 units wide at s = 1, pure function of time, colours from the style's tokens.
//   o.face  : 'smile' | 'happy' | 'wow' | 'calm' ... gives the icon a little face (FACE_SPOTS lists the icons where it fits)
//   o.shine : twinkling sparks around it          o.float : false stops the gentle bobbing
// The older icons (ic.* in variety.js, art.* in world.js) are unchanged; wrap them with sticker() from cute.js for the same charm.
import { ctx, clamp, TAU } from './lib.js';
import { T, lc } from './world.js';
import { part, fillP, line, tr } from './soft.js';
import { iconFace, twinkle } from './cute.js';

const P = (f) => () => { ctx.beginPath(); f(); };
const MIST = 'mist:.36', AMB = 'amber:.55', OLD = 'amberD:.55', PAPER = 'paper:.34', DARK = 'night:1';
const blob = (cx, cy, rx, ry, wob, k) => { ctx.moveTo(cx + rx, cy); for (let i = 1; i <= 90; i++) { const a = (i / 90) * TAU, r = 1 + wob * Math.sin(a * k + 0.6) + wob * 0.5 * Math.sin(a * (k + 3)); ctx.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r); } ctx.closePath(); };

const base = {
  globe(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    part(P(() => ctx.arc(0, 0, 92, 0, TAU)), 'aqua:.72', T.fog, 4, p, 600);
    for (const k of [0, 1.1]) { const rx = Math.abs(Math.cos(t * 0.7 + k)) * 92; line(P(() => ctx.ellipse(0, 0, Math.max(rx, 2), 92, 0, 0, TAU)), T.mist, 2.6, p, 500, 0.8); }
    line(P(() => { ctx.moveTo(-92, 0); ctx.lineTo(92, 0); ctx.moveTo(-82, -42); ctx.quadraticCurveTo(0, -52, 82, -42); ctx.moveTo(-82, 42); ctx.quadraticCurveTo(0, 52, 82, 42); }), T.mist, 2.4, p, 500, 0.8);
    part(P(() => { ctx.moveTo(-50, -38); ctx.quadraticCurveTo(-20, -64, 10, -40); ctx.quadraticCurveTo(-4, -10, -24, 4); ctx.quadraticCurveTo(-52, -4, -50, -38); }), 'ok:.85', T.amber, 3, p, 260);
    part(P(() => { ctx.moveTo(22, 12); ctx.quadraticCurveTo(54, 6, 60, 36); ctx.quadraticCurveTo(44, 66, 28, 46); ctx.closePath(); }), 'ok:.85', T.amber, 3, p, 200); }); },
  brain(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => blob(0, -4, 96, 70, 0.055, 6)), 'rose:.78', T.fog, 4, p, 640);
    line(P(() => { ctx.moveTo(0, -66); ctx.quadraticCurveTo(-10, -20, 4, 8); ctx.quadraticCurveTo(-4, 34, 0, 62); ctx.moveTo(-60, -22); ctx.quadraticCurveTo(-36, -34, -22, -14); ctx.moveTo(-70, 12); ctx.quadraticCurveTo(-44, 0, -28, 20); ctx.moveTo(60, -22); ctx.quadraticCurveTo(36, -34, 22, -14); ctx.moveTo(70, 12); ctx.quadraticCurveTo(44, 0, 28, 20); ctx.moveTo(-40, 40); ctx.quadraticCurveTo(-22, 28, -12, 44); ctx.moveTo(40, 40); ctx.quadraticCurveTo(22, 28, 12, 44); }), T.mist, 2.8, p, 500, 0.9);
    part(P(() => { ctx.moveTo(-14, 64); ctx.quadraticCurveTo(-8, 90, 8, 96); ctx.lineTo(18, 88); ctx.quadraticCurveTo(10, 78, 14, 64); ctx.closePath(); }), 'rose:.6', T.amber, 3, p, 140); }); },
  atom(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    for (const r of [0, 1, 2]) { ctx.save(); ctx.rotate((r * Math.PI) / 3); line(P(() => ctx.ellipse(0, 0, 96, 34, 0, 0, TAU)), T.fog, 3.2, p, 520); if (p > 0.8) { const a = t * (1.6 + r * 0.4) + r * 2; ctx.fillStyle = lc(T.amber); ctx.beginPath(); ctx.arc(Math.cos(a) * 96, Math.sin(a) * 34, 7, 0, TAU); ctx.fill(); } ctx.restore(); }
    part(P(() => ctx.arc(0, 0, 14, 0, TAU)), 'amber:0.81', T.amber, 3.4, p, 100); }); },
  headPuzzle(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-34, 92); ctx.lineTo(-36, 52); ctx.bezierCurveTo(-74, 26, -80, -48, -34, -82); ctx.bezierCurveTo(8, -110, 66, -90, 72, -44); ctx.lineTo(90, -2); ctx.lineTo(72, 6); ctx.quadraticCurveTo(76, 22, 60, 28); ctx.quadraticCurveTo(56, 40, 40, 44); ctx.lineTo(38, 92); }), 'aqua:.6', T.fog, 4, p, 640);
    ctx.save(); ctx.translate(-6, -22); part(P(() => { ctx.moveTo(-26, -26); ctx.lineTo(-9, -26); ctx.arc(0, -33, 9, Math.PI, TAU); ctx.lineTo(26, -26); ctx.lineTo(26, -9); ctx.arc(33, 0, 9, -Math.PI / 2, Math.PI / 2); ctx.lineTo(26, 26); ctx.lineTo(-26, 26); ctx.closePath(); }), 'amber:.9', T.amber, 3.4, p, 260); ctx.restore(); }); },
  bust(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-76, 62); ctx.quadraticCurveTo(-76, 18, -22, 8); ctx.lineTo(22, 8); ctx.quadraticCurveTo(76, 18, 76, 62); ctx.closePath(); }), 'paper:.88', T.fog, 3.6, p, 360);
    part(P(() => ctx.roundRect(-18, -12, 36, 26, 8)), 'paper:.88', T.fog, 3.2, p, 140);
    part(P(() => ctx.ellipse(0, -56, 38, 46, 0, 0, TAU)), 'paper:.88', T.fog, 3.8, p, 300);
    part(P(() => { ctx.moveTo(-38, -62); ctx.quadraticCurveTo(-30, -108, 8, -102); ctx.quadraticCurveTo(44, -98, 38, -62); ctx.quadraticCurveTo(24, -86, 0, -80); ctx.quadraticCurveTo(-24, -76, -38, -62); }), 'slate:1', T.mist, 3, p, 240);
    line(P(() => { ctx.moveTo(4, -64); ctx.lineTo(10, -46); ctx.lineTo(2, -42); }), T.mist, 2.6, p, 70);
    part(P(() => ctx.roundRect(-62, 62, 124, 24, 6)), 'mist:.6', T.fog, 3.4, p, 300); }); },
  plant(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    line(P(() => { ctx.moveTo(0, 30); ctx.quadraticCurveTo(-4, -30, 0, -80); }), T.fog, 3, p, 160);
    [[-0.9, 64], [0.9, 64], [-0.25, 76], [0.4, 56]].forEach(([r, L], i) => { ctx.save(); ctx.translate(0, -30 - i * 14); ctx.rotate(r + Math.sin(t * 1.2 + i) * 0.03); part(P(() => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.6, -L * 0.25, 0, -L); ctx.quadraticCurveTo(-L * 0.6, -L * 0.25, 0, 0); }), i % 2 ? 'ok:.85' : 'aqua:.65', i % 2 ? T.amber : T.fog, 3, p, 220); ctx.restore(); });
    part(P(() => { ctx.moveTo(-42, 26); ctx.lineTo(42, 26); ctx.lineTo(32, 86); ctx.lineTo(-32, 86); ctx.closePath(); }), 'rose:.82', T.amberD, 3.6, p, 320); }); },
  camera(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => ctx.roundRect(-94, -42, 188, 106, 16)), 'aqua:.68', T.fog, 3.8, p, 560);
    part(P(() => ctx.roundRect(-34, -64, 68, 24, 8)), 'aqua:.68', T.fog, 3.2, p, 220);
    part(P(() => ctx.arc(0, 10, 40, 0, TAU)), DARK, T.fog, 4, p, 260); part(P(() => ctx.arc(0, 10, 24, 0, TAU)), 'amber:.85', T.amber, 3.4, p, 160);
    line(P(() => ctx.arc(-9, 2, 6, Math.PI, Math.PI * 1.6)), T.fog, 2.4, p, 40, 0.9);
    part(P(() => ctx.roundRect(60, -30, 22, 12, 4)), 'amber:.85', T.amber, 2.8, p, 90); }); },
  bookStack(x, y, s, p = 1) { tr(x, y, s, () => {
    [[40, 176, 0, 'aqua:.75', T.fog], [4, 160, -4, 'amber:.85', T.amber], [-32, 168, 3, 'rose:.8', T.amberD]].forEach(([yy, w, dx, f, c]) => { part(P(() => ctx.roundRect(-w / 2 + dx, yy, w, 34, 5)), f, c, 3.6, p, 460); line(P(() => { ctx.moveTo(-w / 2 + dx + 14, yy + 7); ctx.lineTo(-w / 2 + dx + 14, yy + 27); ctx.moveTo(w / 2 + dx - 12, yy + 17); ctx.lineTo(w / 2 + dx - 40, yy + 17); }), T.mist, 2.2, p, 120, 0.8); }); }); },
  beaker(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-54, -88); ctx.lineTo(54, -88); ctx.moveTo(-46, -88); ctx.lineTo(-52, 70); ctx.quadraticCurveTo(-52, 88, -34, 88); ctx.lineTo(34, 88); ctx.quadraticCurveTo(52, 88, 52, 70); ctx.lineTo(46, -88); }), 'mist:0.24', T.fog, 4, p, 520);
    fillP(P(() => { ctx.moveTo(-50, 6); ctx.lineTo(-52, 70); ctx.quadraticCurveTo(-52, 88, -34, 88); ctx.lineTo(34, 88); ctx.quadraticCurveTo(52, 88, 52, 70); ctx.lineTo(50, 6); ctx.closePath(); }), 'aqua:.82', p);
    line(P(() => { for (let i = 0; i < 4; i++) { ctx.moveTo(-46, -50 + i * 26); ctx.lineTo(-24, -50 + i * 26); } }), T.mist, 2.4, p, 160, 0.8);
    if (p > 0.8) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.9 * (1 - u); ctx.strokeStyle = lc(T.amber); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-14 + i * 16, 62 - u * 60, 5 + i, 0, TAU); ctx.stroke(); ctx.restore(); } }); },
  tubeRack(x, y, s, p = 1) { tr(x, y, s, () => {
    [[-56, 'amber:.85', 40], [0, 'aqua:.82', 20], [56, 'rose:.85', 54]].forEach(([dx, f, lv]) => { part(P(() => { ctx.moveTo(dx - 17, -66); ctx.lineTo(dx - 17, 44); ctx.quadraticCurveTo(dx, 66, dx + 17, 44); ctx.lineTo(dx + 17, -66); }), 'mist:0.21', T.fog, 3.4, p, 300); fillP(P(() => { ctx.moveTo(dx - 16, 44 - lv); ctx.lineTo(dx - 16, 44); ctx.quadraticCurveTo(dx, 64, dx + 16, 44); ctx.lineTo(dx + 16, 44 - lv); ctx.closePath(); }), f, p); });
    part(P(() => ctx.roundRect(-92, -30, 184, 14, 6)), MIST, T.fog, 3.4, p, 400); line(P(() => { ctx.moveTo(-86, -16); ctx.lineTo(-86, 82); ctx.moveTo(86, -16); ctx.lineTo(86, 82); ctx.moveTo(-86, 82); ctx.lineTo(86, 82); }), T.fog, 3.4, p, 500); }); },
  oscilloscope(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    part(P(() => ctx.roundRect(-100, -72, 200, 144, 14)), 'mist:.55', T.fog, 3.8, p, 640);
    part(P(() => ctx.roundRect(-86, -58, 112, 88, 8)), DARK, T.mist, 3, p, 400);
    line(P(() => { for (let i = 0; i <= 40; i++) { const u = i / 40, px = -80 + u * 100, py = -14 - Math.sin(u * 14 + t * 3) * 22; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }), T.amber, 3.4, p, 260);
    for (const [cx2, cy2] of [[62, -28], [62, 12]]) part(P(() => ctx.arc(cx2, cy2, 14, 0, TAU)), DARK, T.fog, 3, p, 90);
    line(P(() => { for (let i = 0; i < 4; i++) { ctx.moveTo(-82 + i * 28, 50); ctx.lineTo(-64 + i * 28, 50); } }), T.mist, 4, p, 120, 0.9); }); },
  drawCompass(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => ctx.arc(0, -86, 10, 0, TAU)), 'amber:.85', T.amber, 3.2, p, 80);
    line(P(() => { ctx.moveTo(0, -76); ctx.lineTo(-52, 86); ctx.moveTo(0, -76); ctx.lineTo(48, 86); ctx.moveTo(-26, 4); ctx.quadraticCurveTo(0, 22, 24, 4); }), T.fog, 4.4, p, 520);
    line(P(() => { ctx.moveTo(-52, 86); ctx.lineTo(-56, 100); ctx.moveTo(48, 86); ctx.lineTo(50, 100); }), T.amber, 4, p, 40); line(P(() => { ctx.moveTo(-10, -96); ctx.lineTo(10, -96); }), T.fog, 4, p, 30); }); },
  prism(x, y, s, p = 1) { tr(x, y, s, () => {
    line(P(() => { ctx.moveTo(-130, 14); ctx.lineTo(-38, 4); }), T.fog, 3.4, p, 140);
    part(P(() => { ctx.moveTo(-60, 70); ctx.lineTo(0, -64); ctx.lineTo(60, 70); ctx.closePath(); }), 'mist:0.28', T.fog, 4, p, 420);
    [[T.amber, -22], [T.amberD, -4], [T.mist, 14], [T.brick, 32]].forEach(([c, dy], i) => line(P(() => { ctx.moveTo(22, 12 + i * 6); ctx.lineTo(120, dy + 24); }), c, 3.4, p, 160, 0.95)); }); },
  tuningFork(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-26, -90); ctx.lineTo(-26, 0); ctx.quadraticCurveTo(-26, 26, 0, 26); ctx.quadraticCurveTo(26, 26, 26, 0); ctx.lineTo(26, -90); ctx.lineTo(14, -90); ctx.lineTo(14, -2); ctx.quadraticCurveTo(14, 14, 0, 14); ctx.quadraticCurveTo(-14, 14, -14, -2); ctx.lineTo(-14, -90); ctx.closePath(); }), 'aqua:.65', T.fog, 3.8, p, 420);
    part(P(() => ctx.roundRect(-8, 26, 16, 62, 8)), 'aqua:.65', T.fog, 3.4, p, 160);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(P(() => ctx.arc(sd * 26, -60, 22 + i * 18 + ((t * 20) % 18), -0.9 + (sd < 0 ? Math.PI : 0), 0.9 + (sd < 0 ? Math.PI : 0))), T.amber, 3, p, 100, clamp(1 - i * 0.3)); }); },
  waveform(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    line(P(() => { for (let i = 0; i < 25; i++) { const px = -96 + i * 8, h = (Math.abs(Math.sin(i * 0.55 + t * 3)) * 0.7 + 0.15) * 80 * Math.sin((i / 24) * Math.PI) + 4; ctx.moveTo(px, -h); ctx.lineTo(px, h); } }), T.amber, 3.4, p, 500); }); },
  distill(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-70, -30); ctx.lineTo(-70, -66); ctx.lineTo(-38, -66); ctx.lineTo(-38, -30); ctx.arc(-54, 18, 50, -1.0, Math.PI + 1.0, false); ctx.closePath(); }), 'mist:0.26', T.fog, 3.8, p, 520);
    fillP(P(() => { ctx.arc(-54, 18, 46, 0.2, Math.PI - 0.2); ctx.closePath(); }), 'amber:0.51', p);
    line(P(() => { ctx.moveTo(-54, -66); ctx.lineTo(-54, -90); ctx.lineTo(60, -90); ctx.lineTo(60, 10); }), T.fog, 3.6, p, 400);
    part(P(() => { ctx.moveTo(34, 6); ctx.lineTo(86, 6); ctx.lineTo(80, 84); ctx.lineTo(40, 84); ctx.closePath(); }), 'mist:0.26', T.fog, 3.6, p, 260);
    part(P(() => { ctx.moveTo(-54, 82); ctx.quadraticCurveTo(-72, 98, -54, 110 + Math.sin(t * 8) * 3); ctx.quadraticCurveTo(-36, 98, -54, 82); }), 'amber:0.69', T.amber, 3, p, 100); }); },
  setSquare(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-70, 64); ctx.lineTo(-70, -64); ctx.lineTo(80, 64); ctx.closePath(); moveInner(); }), 'aqua:.6', T.fog, 3.8, p, 520);
    line(P(() => { for (let i = 0; i < 7; i++) { ctx.moveTo(-70 + i * 22, 64); ctx.lineTo(-70 + i * 22, 52); } }), T.mist, 2.4, p, 100, 0.8);
    function moveInner() { ctx.moveTo(-48, 34); ctx.lineTo(-48, -14); ctx.lineTo(-10, 34); ctx.closePath(); } }); },
  folder(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-90, -54); ctx.lineTo(-30, -54); ctx.lineTo(-14, -38); ctx.lineTo(90, -38); ctx.lineTo(90, 66); ctx.lineTo(-90, 66); ctx.closePath(); }), 'amber:.8', T.amberD, 3.8, p, 560);
    part(P(() => ctx.roundRect(-76, -24, 140, 70, 4)), 'paper:.9', T.fog, 3, p, 320);
    part(P(() => { ctx.moveTo(-90, -4); ctx.lineTo(90, -4); ctx.lineTo(80, 66); ctx.lineTo(-90, 66); ctx.closePath(); }), 'amber:.8', T.amber, 3.4, p, 480); }); },
  protractor(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.arc(0, 40, 100, Math.PI, TAU); ctx.closePath(); }), 'aqua:.5', T.fog, 3.8, p, 500);
    line(P(() => { for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI, r1 = i % 3 ? 90 : 82; ctx.moveTo(Math.cos(a) * 100, 40 + Math.sin(a) * 100); ctx.lineTo(Math.cos(a) * r1, 40 + Math.sin(a) * r1); } }), T.mist, 2.2, p, 400, 0.9);
    line(P(() => { ctx.moveTo(0, 40); ctx.lineTo(Math.cos(Math.PI * 1.7) * 92, 40 + Math.sin(Math.PI * 1.7) * 92); }), T.amber, 3.6, p, 140); part(P(() => ctx.arc(0, 40, 6, 0, TAU)), AMB, T.amber, 3, p, 40); }); },
  armillary(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    line(P(() => ctx.arc(0, -8, 78, 0, TAU)), T.fog, 3.8, p, 520);
    for (const k of [0, 1]) line(P(() => ctx.ellipse(0, -8, 78, 26 + k * 0, k ? 0.9 + Math.sin(t * 0.5) * 0.1 : -0.5, 0, TAU)), k ? T.amber : T.mist, 3, p, 420, 0.95);
    line(P(() => { ctx.moveTo(-18, -100); ctx.lineTo(18, 84); }), T.fog, 3.2, p, 220);
    part(P(() => ctx.arc(0, -8, 12, 0, TAU)), 'amber:.9', T.amber, 3, p, 80);
    part(P(() => { ctx.moveTo(-40, 96); ctx.lineTo(40, 96); ctx.lineTo(24, 84); ctx.lineTo(-24, 84); ctx.closePath(); }), 'amberD:.75', T.amberD, 3.4, p, 220); }); },
  calipers(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => ctx.roundRect(-98, -26, 196, 26, 6)), 'mist:.65', T.fog, 3.8, p, 520);
    part(P(() => { ctx.moveTo(-98, 0); ctx.lineTo(-74, 0); ctx.lineTo(-74, 76); ctx.lineTo(-90, 86); ctx.lineTo(-98, 70); ctx.closePath(); }), 'mist:.65', T.fog, 3.6, p, 320);
    part(P(() => { ctx.moveTo(10, 0); ctx.lineTo(48, 0); ctx.lineTo(48, 66); ctx.lineTo(34, 76); ctx.lineTo(10, 66); ctx.closePath(); }), 'amber:.85', T.amber, 3.6, p, 300);
    line(P(() => { for (let i = 0; i < 10; i++) { ctx.moveTo(-66 + i * 14, -26); ctx.lineTo(-66 + i * 14, i % 2 ? -17 : -11); } }), T.mist, 2.2, p, 120, 0.9); }); },
  ruler(x, y, s, p = 1) { tr(x, y, s, () => { ctx.rotate(-0.32);
    part(P(() => ctx.roundRect(-104, -22, 208, 44, 6)), 'paper:.82', T.fog, 3.6, p, 560);
    line(P(() => { for (let i = 0; i < 15; i++) { ctx.moveTo(-92 + i * 13.4, -22); ctx.lineTo(-92 + i * 13.4, i % 5 ? -12 : -2); } }), T.amber, 2.6, p, 200, 0.95); }); },
  dna(x, y, s, p = 1, t = 0) { tr(x, y, s, () => {
    const f = (u, ph) => [Math.sin(u * 7 + ph + t * 1.6) * 44, -96 + u * 192];
    line(P(() => { for (let i = 0; i <= 60; i++) { const [px, py] = f(i / 60, 0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }), T.fog, 4, p, 520);
    line(P(() => { for (let i = 0; i <= 60; i++) { const [px, py] = f(i / 60, Math.PI); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }), T.mist, 4, p, 520);
    line(P(() => { for (let i = 1; i < 12; i++) { const [ax, ay] = f(i / 12, 0), [bx] = f(i / 12, Math.PI); ctx.moveTo(ax, ay); ctx.lineTo(bx, ay); } }), T.amber, 2.8, p, 400, 0.9); }); },
  knight(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-50, 72); ctx.lineTo(-44, 40); ctx.quadraticCurveTo(-40, 8, -18, -14); ctx.lineTo(-44, -8); ctx.quadraticCurveTo(-66, -10, -64, -28); ctx.lineTo(-30, -68); ctx.lineTo(-22, -88); ctx.lineTo(-10, -68); ctx.quadraticCurveTo(38, -62, 50, -6); ctx.quadraticCurveTo(62, 36, 54, 72); ctx.closePath(); }), 'paper:.82', T.fog, 4, p, 520);
    part(P(() => ctx.arc(-30, -44, 5, 0, TAU)), 'amber:0.95', T.amber, 2, p, 40);
    part(P(() => ctx.roundRect(-62, 72, 124, 16, 6)), 'paper:.82', T.fog, 3.6, p, 300); }); },
  king(x, y, s, p = 1) { tr(x, y, s, () => {
    line(P(() => { ctx.moveTo(0, -112); ctx.lineTo(0, -80); ctx.moveTo(-14, -98); ctx.lineTo(14, -98); }), T.amber, 4, p, 90);
    part(P(() => { ctx.moveTo(-38, -34); ctx.quadraticCurveTo(-46, -76, 0, -78); ctx.quadraticCurveTo(46, -76, 38, -34); ctx.closePath(); }), 'paper:.85', T.fog, 3.8, p, 260);
    part(P(() => ctx.roundRect(-44, -34, 88, 12, 6)), 'paper:.85', T.fog, 3.4, p, 200);
    part(P(() => { ctx.moveTo(-24, -22); ctx.quadraticCurveTo(-18, 24, -44, 62); ctx.lineTo(44, 62); ctx.quadraticCurveTo(18, 24, 24, -22); ctx.closePath(); }), 'paper:.85', T.fog, 3.6, p, 340);
    part(P(() => ctx.roundRect(-52, 62, 104, 18, 8)), 'paper:.85', T.fog, 3.6, p, 300); }); },
  bishop(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => ctx.arc(0, -96, 9, 0, TAU)), 'amber:.9', T.amber, 3, p, 70);
    part(P(() => { ctx.moveTo(0, -88); ctx.quadraticCurveTo(-40, -52, -26, -20); ctx.lineTo(26, -20); ctx.quadraticCurveTo(40, -52, 0, -88); ctx.closePath(); }), 'paper:.85', T.fog, 3.8, p, 300);
    line(P(() => { ctx.moveTo(-4, -70); ctx.lineTo(10, -52); }), T.amber, 3, p, 40);
    part(P(() => ctx.roundRect(-34, -20, 68, 12, 6)), 'paper:.85', T.fog, 3.4, p, 200);
    part(P(() => { ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-14, 30, -40, 62); ctx.lineTo(40, 62); ctx.quadraticCurveTo(14, 30, 18, -8); ctx.closePath(); }), 'paper:.85', T.fog, 3.6, p, 320);
    part(P(() => ctx.roundRect(-50, 62, 100, 18, 8)), 'paper:.85', T.fog, 3.6, p, 300); }); },
  pyramid(x, y, s, p = 1) { tr(x, y, s, () => {
    part(P(() => { ctx.moveTo(-96, 64); ctx.lineTo(0, -72); ctx.lineTo(96, 64); ctx.closePath(); }), 'amber:.75', T.fog, 4, p, 480);
    part(P(() => { ctx.moveTo(0, -72); ctx.lineTo(96, 64); ctx.lineTo(24, 64); ctx.closePath(); }), 'amberD:.7', T.mist, 3, p, 300);
    line(P(() => { ctx.moveTo(-48, -2); ctx.lineTo(48, -2); ctx.moveTo(-72, 32); ctx.lineTo(72, 32); }), T.mist, 2, p, 300, 0.6); }); },
};


/** where a face fits on an icon: [x, y, size] */
export const FACE_SPOTS = { globe: [0, 14, 0.95], brain: [0, 2, 0.9], bust: [0, -52, 0.55], bookStack: [4, 20, 0.45], beaker: [0, 40, 0.75], folder: [0, 30, 0.85], bishop: [0, -44, 0.42], king: [0, -54, 0.55], pyramid: [0, 34, 0.6], plant: [0, 54, 0.55] };
export const icons = Object.fromEntries(Object.entries(base).map(([name, fn]) => [name, (x, y, s, p = 1, t = 0, o = {}) => {
  if (p <= 0) return; const bob = o.float === false ? 0 : Math.sin(t * 1.7 + name.length) * 4 * s;
  fn(x, y + bob, s, p, t);
  const f = FACE_SPOTS[name]; if (o.face && f) tr(x, y + bob, s, () => iconFace(o.face, f[0], f[1], f[2], t, name.length, clamp((p - 0.6) / 0.3)));
  if (o.shine) twinkle(x, y + bob, 125 * s, t, clamp((p - 0.6) / 0.4));
}]));
export const ICON_NAMES = Object.keys(base);
