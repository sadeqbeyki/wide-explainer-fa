// Wide engine (16:9, 1920x1080): canvas, safe zones, math and drawing primitives.
// Every drawing function uses the shared `ctx` exported here (set once by main.js).
export const W = 1920, H = 1080;
// RES = render scale (?res=0.5 makes a 960x540 draft about 3-4x faster; drawing code always uses 1920x1080 coordinates)
export const RES = typeof location !== 'undefined' ? +(new URLSearchParams(location.search).get('res') || 1) : 1;
export let ctx = null;
export function setCtx(c) { ctx = c; }

// Safe zones for a YouTube video (players draw controls over the bottom ~110 px and cards / the "i" button at the top right).
export const Z = {
  margin: 120,                 // left / right margin
  top: 110, bottom: 850,       // CONTENT lives between these y values; nothing important below 850 (key-phrase caption zone)
  capY: 925,                   // centre of the key-phrase caption
  mark: [120, 64],             // channel mark (top left; the top right belongs to YouTube cards)
  cx: 960, cy: 480,            // centre of the content zone
  endFrom: 20,                 // the last N seconds keep two end-screen tiles free
};

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const TAU = Math.PI * 2;
export const isRTL = (s) => /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(s));
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
