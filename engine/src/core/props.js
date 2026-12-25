// props.js - the things around the cast: tree, house, car, lamp, microscope, telescope, laptop, pawn. Base centre = origin (they stand on the ground).
// props.name(x, y, s, p, extra): extra = time for tree / car, "lit" 0..1 for house, glow 0..1 for lamp. Colours from the style's tokens.
import { ctx, clamp, TAU } from './lib.js';
import { T, lc, RGB } from './world.js';
import { part, fillP, line, tr } from './soft.js';

const blob = (cx, cy, rx, ry, wob, k = 6) => { ctx.beginPath(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, r = 1 + wob * Math.sin(a * k + 0.6) + wob * 0.5 * Math.sin(a * (k + 3)); const px = cx + Math.cos(a) * rx * r, py = cy + Math.sin(a) * ry * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };

export const props = {
  tree(x, y, s, p = 1, t = 0) {
    tr(x, y, s, () => {
      part(() => { ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-10, -70, -20, -140); ctx.lineTo(20, -140); ctx.quadraticCurveTo(10, -70, 14, 0); ctx.closePath(); }, 'amberD:.55', T.amberD, 3.4, p, 360);
      ctx.save(); ctx.translate(0, -140); ctx.rotate(Math.sin(t * 1.2) * 0.012); ctx.translate(0, 140);
      part(() => blob(0, -215, 100, 82, 0.07), 'ok:.72', T.fog, 3.6, p, 900);
      line(() => { ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, -200); ctx.moveTo(0, -176); ctx.lineTo(-38, -214); ctx.moveTo(0, -190); ctx.lineTo(36, -230); }, T.amberD, 2.8, p, 260, 0.85);
      if (p > 0.7) for (const [lx, ly] of [[-52, -236], [44, -186], [10, -262]]) { ctx.save(); ctx.globalAlpha = clamp((p - 0.7) * 3); ctx.fillStyle = lc(T.amber); ctx.beginPath(); ctx.arc(lx, ly, 5.5, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.restore();
    });
  },
  house(x, y, s, p = 1, lit = 1) {
    tr(x, y, s, () => {
      part(() => { ctx.beginPath(); ctx.roundRect(-92, -132, 184, 132, 6); }, 'paper:.8', T.fog, 3.6, p, 700);
      part(() => { ctx.beginPath(); ctx.moveTo(-112, -130); ctx.lineTo(0, -214); ctx.lineTo(112, -130); ctx.closePath(); }, 'rose:.85', T.rose, 3.6, p, 600);
      line(() => { ctx.beginPath(); ctx.roundRect(46, -214, 22, 50, 3); }, T.fog, 3, p, 160, 0.9);
      part(() => { ctx.beginPath(); ctx.roundRect(-62, -82, 38, 82, 8); }, 'amber:.55', T.amber, 3.4, p, 300);
      part(() => { ctx.beginPath(); ctx.rect(14, -108, 56, 50); ctx.moveTo(42, -108); ctx.lineTo(42, -58); ctx.moveTo(14, -83); ctx.lineTo(70, -83); }, `amber:${0.14 + 0.45 * lit}`, T.amber, 3, p, 300);
    });
  },
  car(x, y, s, p = 1, t = 0) {
    tr(x, y, s, () => {
      const bounce = Math.sin(t * 6) * 0.8; ctx.translate(0, bounce);
      part(() => { ctx.beginPath(); ctx.moveTo(-138, -34); ctx.lineTo(-138, -62); ctx.quadraticCurveTo(-138, -74, -122, -76); ctx.lineTo(-72, -80); ctx.lineTo(-44, -114); ctx.quadraticCurveTo(-38, -120, -28, -120); ctx.lineTo(44, -120); ctx.quadraticCurveTo(56, -120, 63, -111); ctx.lineTo(90, -78); ctx.lineTo(124, -72); ctx.quadraticCurveTo(140, -68, 140, -52); ctx.lineTo(140, -34); ctx.closePath(); }, 'aqua:.75', T.fog, 3.8, p, 900);
      line(() => { ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(-38, -108); ctx.lineTo(0, -108); ctx.lineTo(0, -80); ctx.closePath(); ctx.moveTo(14, -80); ctx.lineTo(14, -108); ctx.lineTo(42, -108); ctx.lineTo(66, -80); ctx.closePath(); }, T.mist, 3, p, 420, 0.9);
      if (p > 0.6) { ctx.save(); ctx.globalAlpha = clamp((p - 0.6) * 3) * 0.9; ctx.fillStyle = lc(T.amber); ctx.beginPath(); ctx.ellipse(134, -56, 6, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      for (const wx of [-76, 80]) {
        part(() => { ctx.beginPath(); ctx.arc(wx, -26, 28, 0, TAU); }, 'night:1.0', T.fog, 4, p, 200);
        line(() => { ctx.beginPath(); ctx.arc(wx, -26, 10, 0, TAU); }, T.amber, 3, p, 70);
        if (p > 0.8) line(() => { ctx.beginPath(); const a = t * 5 * (wx > 0 ? 1 : 1); ctx.moveTo(wx + Math.cos(a) * 11, -26 + Math.sin(a) * 11); ctx.lineTo(wx + Math.cos(a) * 21, -26 + Math.sin(a) * 21); ctx.moveTo(wx + Math.cos(a + 2.1) * 11, -26 + Math.sin(a + 2.1) * 11); ctx.lineTo(wx + Math.cos(a + 2.1) * 21, -26 + Math.sin(a + 2.1) * 21); ctx.moveTo(wx + Math.cos(a + 4.2) * 11, -26 + Math.sin(a + 4.2) * 11); ctx.lineTo(wx + Math.cos(a + 4.2) * 21, -26 + Math.sin(a + 4.2) * 21); }, T.mist, 2.2, 1, 60, 0.7);
      }
    });
  },
  lamp(x, y, s, p = 1, glowK = 1) {
    tr(x, y, s, () => {
      if (p > 0.5 && glowK > 0) { const g = ctx.createRadialGradient(46, -250, 0, 46, -250, 230); g.addColorStop(0, `rgba(${RGB.amber},${0.34 * glowK * clamp((p - 0.5) * 2)})`); g.addColorStop(1, `rgba(${RGB.amber},0)`); ctx.fillStyle = g; ctx.fillRect(-200, -480, 520, 560); }
      line(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); ctx.quadraticCurveTo(0, -292, 34, -292); ctx.lineTo(48, -292); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); }, T.fog, 4, p, 700);
      part(() => { ctx.beginPath(); ctx.moveTo(34, -292); ctx.lineTo(66, -292); ctx.lineTo(58, -262); ctx.lineTo(42, -262); ctx.closePath(); }, `amber:${0.3 + 0.5 * glowK}`, T.amber, 3.4, p, 200);
    });
  },
  microscope(x, y, s, p = 1) {
    tr(x, y, s, () => {
      part(() => { ctx.beginPath(); ctx.roundRect(-52, -14, 104, 16, 7); }, 'aqua:.7', T.fog, 3.4, p, 300);
      line(() => { ctx.beginPath(); ctx.moveTo(30, -14); ctx.bezierCurveTo(78, -50, 70, -150, 14, -184); ctx.moveTo(-34, -66); ctx.lineTo(24, -66); }, T.fog, 3.8, p, 600);
      ctx.save(); ctx.translate(-8, -128); ctx.rotate(-0.32);
      part(() => { ctx.beginPath(); ctx.roundRect(-17, -62, 34, 104, 7); }, 'aqua:.7', T.fog, 3.6, p, 320);
      part(() => { ctx.beginPath(); ctx.roundRect(-10, -86, 20, 24, 5); }, 'amber:.55', T.amber, 3.2, p, 140);
      part(() => { ctx.beginPath(); ctx.roundRect(-9, 42, 18, 22, 4); }, 'amber:.55', T.amber, 3, p, 120);
      ctx.restore();
    });
  },
  telescope(x, y, s, p = 1) {
    tr(x, y, s, () => {
      line(() => { ctx.beginPath(); ctx.moveTo(-6, -78); ctx.lineTo(-58, 0); ctx.moveTo(6, -78); ctx.lineTo(58, 0); ctx.moveTo(0, -78); ctx.lineTo(4, 6); }, T.fog, 3.6, p, 500);
      ctx.save(); ctx.translate(0, -96); ctx.rotate(-0.42);
      part(() => { ctx.beginPath(); ctx.roundRect(-96, -22, 192, 44, 11); }, 'aqua:.7', T.fog, 3.6, p, 520);
      line(() => { ctx.beginPath(); ctx.moveTo(-44, -22); ctx.lineTo(-44, 22); ctx.moveTo(40, -22); ctx.lineTo(40, 22); }, T.mist, 2.6, p, 100, 0.8);
      part(() => { ctx.beginPath(); ctx.roundRect(-118, -12, 24, 24, 6); }, 'amber:.55', T.amber, 3.2, p, 120);
      ctx.restore();
    });
  },
  laptop(x, y, s, p = 1) {
    tr(x, y, s, () => {
      part(() => { ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(-58, -104); ctx.lineTo(58, -104); ctx.lineTo(70, -6); ctx.closePath(); }, 'night:1.0', T.fog, 3.6, p, 500);
      fillP(() => { ctx.beginPath(); ctx.roundRect(-46, -92, 92, 70, 6); }, 'amber:0.36', p);
      line(() => { ctx.beginPath(); ctx.roundRect(-86, -6, 172, 14, 7); }, T.fog, 3.6, p, 460);
    });
  },
  pawn(x, y, s, p = 1) {
    tr(x, y, s, () => {
      part(() => { ctx.beginPath(); ctx.arc(0, -108, 20, 0, TAU); }, 'amber:.85', T.amber, 3.4, p, 140);
      part(() => { ctx.beginPath(); ctx.roundRect(-30, -86, 60, 11, 5); }, 'paper:.82', T.fog, 3.2, p, 160);
      part(() => { ctx.beginPath(); ctx.moveTo(-17, -74); ctx.quadraticCurveTo(-10, -26, -36, -12); ctx.lineTo(36, -12); ctx.quadraticCurveTo(10, -26, 17, -74); ctx.closePath(); }, 'paper:.82', T.fog, 3.4, p, 300);
      part(() => { ctx.beginPath(); ctx.roundRect(-44, -12, 88, 16, 8); }, 'paper:.82', T.fog, 3.4, p, 260);
    });
  },
};

export const PROP_NAMES = Object.keys(props);
