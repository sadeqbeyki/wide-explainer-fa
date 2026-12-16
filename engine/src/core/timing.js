// Timing: everything on screen is placed on the narration's clock.
//   data/lines.json  { duration, lines: [{ i, text, start, end }] }   (voice.py, or estimate.py for captions-only)
//   data/words.json  [{ w, line, s, e }]                                (words.py, or estimate.py)
// L(i) = line i start · Le(i) = line i end · Wd(word, line) = start of the first word in that line matching
// the prefix (case/punctuation ignored; throws if it isn't there, so a rewritten script can't silently drift).
export const T = { dur: 0, lines: [], words: [], ids: {}, misses: [] };
export const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}']+/gu, '');

export async function loadTiming() {
  const get = async (f) => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error(`missing ${f}: run voice.py + words.py (or estimate.py)`); return r.json(); };
  const lines = await get('data/lines.json'), words = await get('data/words.json');
  T.lines = lines.lines; T.words = words; T.dur = lines.duration;
  return T;
}
// A line is given by its number or by its id (script.json: { "id": "intro", "text": ... }): ids stay valid when lines are added or removed, numbers do not.
export const setIds = (lines) => { T.ids = {}; (lines || []).forEach((l, i) => { if (l.id) T.ids[l.id] = i; }); };
export const ix = (i) => { if (typeof i !== 'string') return i; if (!(i in T.ids)) throw new Error(`no line with id "${i}"`); return T.ids[i]; };
export const L = (i) => { const l = T.lines[ix(i)]; if (!l) throw new Error(`no line ${i}`); return l.start; };
export const Le = (i) => { const l = T.lines[ix(i)]; if (!l) throw new Error(`no line ${i}`); return l.end; };
/** like Wd, but a word that is not there does not stop the build: the beat falls back to the line start + `back` seconds and the miss is RECORDED (capture.mjs check lists it and fails), so a renamed person or a rewritten line cannot drift silently */
export function Ws(word, line, back = 0.6, which = 's') {
  try { return Wd(word, line, which); } catch (e) { if (/^no line/.test(e.message)) throw e; T.misses.push({ word, line }); return L(line) + back; }
}
export function Wd(word, line, which = 's') {
  line = line == null ? line : ix(line); const n = norm(word);
  const hit = T.words.find((w) => (line == null || w.line === line) && norm(w.w).startsWith(n));
  if (!hit) throw new Error(`word "${word}" not found${line != null ? ` in line ${line}` : ''}`);
  return hit[which];
}
export const lineWords = (i) => T.words.filter((w) => w.line === i);

// anchorChunks(ws, chunks): where each caption phrase starts in the spoken words of one line (ws = lineWords(i), chunks = ["phrase one", ...]).
// A phrase is placed at the word where it is really SAID: every spot whose first word matches is scored by how many of the
// phrase's words follow it in order (an exact word counts 1, a prefix 0.6); the earliest best spot wins, and a later spot
// only replaces it if it matches at least one more word. Phrases are placed in order (each after the previous one).
// Returns [{ idx, found }]; found=false means no word matched and the position is only an estimate from the phrase's share of the line.
export function anchorChunks(ws, chunks) {
  const cw = chunks.map((c) => c.split(/\s+/).map((w) => norm(w))), N = cw.reduce((a, c) => a + c.length, 0);
  const hit = (w, f) => { if (!f) return 0; const a = norm(w.w); return a === f ? 1 : ((f.length > 2 && a.startsWith(f)) || (a.length > 3 && f.startsWith(a)) ? 0.6 : 0); };   // either side may be the longer form («زنجیره‌ی» vs «زنجیره»)
  const out = []; let from = -1, acc = 0;
  cw.forEach((c) => {
    let best = -1, bs = 0;
    for (let k = from + 1; k < ws.length; k++) {
      const s0 = hit(ws[k], c[0]); if (!s0) continue;
      let s = s0, p = k;
      for (let m = 1; m < c.length; m++) for (let q = p + 1; q <= Math.min(ws.length - 1, p + 3); q++) { const h = hit(ws[q], c[m]); if (h) { s += h; p = q; break; } }
      if (best < 0 || s > bs + 0.5) { best = k; bs = s; }
    }
    const found = best >= 0; if (!found) best = Math.max(from + 1, Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
    out.push({ idx: Math.min(best, ws.length - 1), found }); from = best; acc += c.length;
  });
  return out;
}
