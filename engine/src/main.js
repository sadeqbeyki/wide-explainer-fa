// Boot: fonts → script + timing → captions → shots. Then draw(t) renders film time t (pure function of t).
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots(), captions(), chapters().
import { W, H, RES, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming, setIds } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';
import { draw as drawFrame } from './core/render.js';
import { loadAssets } from './core/assets.js';
import { loadSources } from './core/sources.js';
import { THEME } from './theme.js';
import { loadImages } from './core/wide.js';

const cv = document.getElementById('cv'); cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
setCtx(cv.getContext('2d', { willReadFrequently: true, alpha: false }));
const OP = (window.OP = { ready: false });

(async () => {
  try {
    for (const f of [...new Set([...THEME.fontsToLoad, ...Object.values(THEME.FONT).map((f) => f.replace('{s}', 100))])]) await document.fonts.load(f, 'آب Ab');
    await loadAssets(); await loadSources();
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadImages(script); await loadTiming(); setIds(script.lines);
    buildCaptions(script);
    const { shots, cues } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur; OP.misses = () => T.misses.map((m) => ({ word: m.word, line: m.line }));
    const meta = { brand: script.brand };
    const draw = (t) => drawFrame(t, shots, meta); OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.chapters = () => (script.chapters || []).map((c) => ({ title: c.title, at: +(T.lines[c.line]?.start ?? 0).toFixed(3) }));
    // thumbnail: frame at time t + a big title (<= 4 words) on the right, 1280x720 JPEG
    OP.thumb = (t, title, sub = '', q = 0.9) => {
      drawFrame(t, shots, { ...meta, clean: true }); const c = ctx, g = c.createLinearGradient(W * 0.2, 0, W, 0); g.addColorStop(0, `rgba(${THEME.bg.deepRGB},0)`); g.addColorStop(0.55, `rgba(${THEME.bg.deepRGB},.78)`); g.addColorStop(1, `rgba(${THEME.bg.deepRGB},.92)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.save(); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle'; const words = String(title).split(/\s+/), lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
      lines.forEach((ln, i) => { c.font = THEME.FONT.num.replace('{s}', 230); c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = THEME.T.night; c.strokeText(ln, W - 90, 400 + (i - (lines.length - 1) / 2) * 250); c.fillStyle = i === lines.length - 1 ? THEME.T.amber : THEME.captionText; c.fillText(ln, W - 90, 400 + (i - (lines.length - 1) / 2) * 250); });
      if (sub) { c.font = THEME.FONT.cap.replace('{s}', 70); c.fillStyle = THEME.T.mist; c.fillText(sub, W - 90, 790); } c.restore();
      const o = document.createElement('canvas'); o.width = 1280; o.height = 720; o.getContext('2d').drawImage(cv, 0, 0, 1280, 720); return o.toDataURL('image/jpeg', q);
    };
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
