"""Subtitle files for YouTube from the narration timing: data/lines.json + data/words.json -> .srt and .vtt (Persian, right-to-left safe).

  node scripts/wide.mjs py scripts/srt.py <project> [--out renders/subs] [--max-chars 38] [--max-lines 2]

Upload the .srt in YouTube Studio -> Subtitles (language Persian). Cues follow the REAL word times, break at phrase boundaries
(commas, full stops), stay between 1 and 6 s, and never split mid-word. Chapter-title lines marked "nocap" still get subtitles:
subtitles are for accessibility, the on-screen key phrases are a design element.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
import argparse, json, re
from pathlib import Path

ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--out', default='renders/subs')
ap.add_argument('--max-chars', type=int, default=38); ap.add_argument('--max-lines', type=int, default=2)
a = ap.parse_args(); P = Path(a.project)
words = json.loads((P / 'data/words.json').read_text(encoding='utf-8')); lines = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']
RLM = '\u200f'

def ts(t, vtt=False):
    ms = int(round(t * 1000)); h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, ms = divmod(r, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{'.' if vtt else ','}{ms:03d}"

def wrap(txt):
    ws = txt.split()
    if len(txt) <= a.max_chars or a.max_lines == 1: return [txt]
    best = None
    for i in range(1, len(ws)):
        x, y = ' '.join(ws[:i]), ' '.join(ws[i:]); m = max(len(x), len(y))
        if best is None or m < best[0]: best = (m, [x, y])
    return best[1]

cues = []
for li, ln in enumerate(lines):
    ws = [w for w in words if w['line'] == li]; cur = []
    def flush():
        global cur
        if cur: cues.append((cur[0]['s'], cur[-1]['e'], ' '.join(w['w'] for w in cur))); cur = []
    for w in ws:
        cur.append(w); txt = ' '.join(x['w'] for x in cur); dur = w['e'] - cur[0]['s']
        end_punct = bool(re.search(r'[،,.؟?!:؛]$', w['w']))
        if len(txt) >= a.max_chars * a.max_lines - 6 or dur >= 5.5 or (end_punct and (len(txt) >= 18 or dur >= 2.5)): flush()
    flush()
out = []
for s, e, t in cues:
    if out and e - s < 1.0 and out[-1][1] > s - 0.4 and len(out[-1][2]) + len(t) < a.max_chars * a.max_lines and (e - out[-1][0]) < 6: out[-1] = (out[-1][0], e, out[-1][2] + ' ' + t)
    else: out.append((s, e, t))
for i, (s, e, t) in enumerate(out):
    nxt = out[i + 1][0] if i + 1 < len(out) else 1e9
    out[i] = (s, min(max(e + 0.15, s + 1.0), nxt - 0.02), t)
d = P / a.out; d.mkdir(parents=True, exist_ok=True)
body = lambda vtt: '\n'.join(f"{i + 1}\n{ts(s, vtt)} --> {ts(e, vtt)}\n" + '\n'.join(RLM + r for r in wrap(t)) + '\n' for i, (s, e, t) in enumerate(out))
(d / 'fa.srt').write_text(body(False), encoding='utf-8'); (d / 'fa.vtt').write_text('WEBVTT\n\n' + body(True), encoding='utf-8')
print(f'{len(out)} cues -> {d / "fa.srt"} , {d / "fa.vtt"}')
