// Gorilla for the paper-ink style, front view: low crest, heavy brow, wide nostrils, long arms, knuckles on the ground, a funny face.
// (x, y) = feet, s = 1 is about 360 px tall. p = draw progress, o.beat = seconds while it drums its chest, o.col = fur colour.
import { ctx, TAU, clamp } from '../core/lib.js';
import { T } from '../core/world.js';

const ell = (x, y, rx, ry, col, a = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fill(); };
const limb = (pts, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.quadraticCurveTo(...pts[1], ...pts[2]); ctx.stroke(); };
const curve = (a, c, b, w, col) => limb([a, c, b], w, col);

export function gorilla(x, y, s = 1, p = 1, o = {}) {
  const k = clamp(p); if (k <= 0) return;
  const fur = o.col || T.fog, skin = o.skin || T.mist, paper = T.night, beat = o.beat || 0, up = beat ? Math.sin(beat * 16) : 0;
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(s, s);
  // short bent legs and feet
  for (const d of [-1, 1]) { curve([d * 48, -100], [d * 92, -62], [d * 66, -18], 52, fur); ell(d * 76, -14, 38, 17, fur); }
  // barrel body with a broad hump of shoulders
  ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-62, -60); ctx.bezierCurveTo(-110, -110, -150, -215, -88, -262); ctx.bezierCurveTo(-45, -300, 45, -300, 88, -262); ctx.bezierCurveTo(150, -215, 110, -110, 62, -60); ctx.quadraticCurveTo(0, -38, -62, -60); ctx.fill();
  // chest plates
  ctx.globalAlpha *= 0.75; for (const d of [-1, 1]) ell(d * 37, -192, 39, 32, skin, d * 0.22); ell(0, -128, 38, 40, skin); ctx.globalAlpha /= 0.75;
  // long arms: resting on the knuckles, or drumming the chest in turn
  for (const d of [-1, 1]) {
    const hit = d * up > 0 ? Math.abs(up) : 0;
    const hand = beat ? [d * (70 - 40 * hit), -192] : [d * 138, -24];
    const elbow = beat ? [d * 196, -172] : [d * 172, -156];
    curve([d * 100, -242], elbow, hand, 50, fur);
    ell(hand[0], hand[1], 33, 26, fur);
    for (let i = -1; i <= 1; i++) curve([hand[0] + i * 14, hand[1] + 6], [hand[0] + i * 15, hand[1] + 14], [hand[0] + i * 14, hand[1] + 20], 5, skin);
  }
  // head: ears, skull with crest
  for (const d of [-1, 1]) { ell(d * 70, -310, 19, 23, fur); ell(d * 71, -310, 9, 12, skin); }
  ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-68, -288); ctx.bezierCurveTo(-78, -340, -40, -352, -20, -368); ctx.quadraticCurveTo(0, -392, 20, -368); ctx.bezierCurveTo(40, -352, 78, -340, 68, -288); ctx.bezierCurveTo(70, -232, -70, -232, -68, -288); ctx.fill();
  // face mask, muzzle
  for (const d of [-1, 1]) ell(d * 24, -312, 30, 27, skin); ell(0, -272, 49, 36, skin);
  // funny eyes: one bigger, looking sideways, one eyebrow lifted
  ell(-22, -312, 15, 16, paper); ell(23, -314, 18, 20, paper); ell(-17, -310, 7, 8, fur); ell(30, -312, 8, 9, fur); ell(-15, -313, 2.5, 2.5, paper); ell(33, -316, 3, 3, paper);
  curve([-48, -328], [-24, -340], [-4, -326], 13, fur); curve([4, -334], [28, -366], [52, -340], 13, fur);
  // nostrils and a crooked grin with one tooth
  ell(-13, -283, 9, 7, fur, 0.5); ell(13, -283, 9, 7, fur, -0.5);
  curve([-27, -260], [6, -236], [32, -267], 6, fur);
  ctx.fillStyle = paper; ctx.fillRect(3, -252, 11, 10);
  curve([-6, -376], [4, -402], [18, -390], 4, fur);   // one stray tuft
  ctx.restore();
}
export const meta = { name: 'gorilla', purpose: 'funny gorilla, front view, knuckle stance or chest drumming', args: 'x, y, s, p, { beat, col }' };
