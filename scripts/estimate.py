"""Estimated timing with NO voice: script.json -> data/lines.json + data/words.json.

  node scripts/wide.mjs py scripts/estimate.py <project> [--wps 2.8]

Use it for a captions-only video (the user records the voiceover later, to the captions), or to preview a cut
before the real voice exists. Each word gets a length from its letters; commas and mid-line full stops add pauses.
When the real narration is ready, words.py (with your recording) overwrites both files and everything re-times itself.
Only the Python standard library is needed.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
import argparse, json, re
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('project')
ap.add_argument('--wps', type=float, default=None, help='speaking rate in words per second')
a = ap.parse_args()
P = Path(a.project)
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
speed = S.get('speed', 1.0)
if a.wps is None: a.wps = 2.6 if S.get('lang', 'en') != 'en' else 2.8     # Persian read at a natural pace: ~2.6 words/s (measured on a real recording)
t = float(S.get('lead', 0.4))
lines, words = [], []
for i, ln in enumerate(S['lines']):
    toks = ln['text'].split()
    letters = [len(re.sub(r'[^\w]', '', w)) or 1 for w in toks]
    base = len(toks) / (a.wps * speed)                                   # seconds of pure speech for this line
    unit = base / sum(l + 2.5 for l in letters)
    start = t
    for w, l in zip(toks, letters):
        d = (l + 2.5) * unit
        words.append({'w': w, 'line': i, 's': round(t, 3), 'e': round(t + d * 0.92, 3)})
        t += d
        if w.endswith(','): t += 0.16
        elif re.search(r'[.?!]$', w) and w is not toks[-1]: t += 0.32
    lines.append({'i': i, 'text': ln['text'], 'start': round(start, 3), 'end': round(t, 3)})
    t += float(ln.get('gap', S.get('gap', 0.32)))
dur = lines[-1]['end'] + max(float(S.get('outro', 0.9)), S['ending'].get('seconds', 8) + S['ending'].get('logo', 3) if S.get('ending') else 0)
(P / 'data').mkdir(exist_ok=True)
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'estimated': True, 'lines': lines}, indent=1), encoding='utf-8')
(P / 'data/words.json').write_text(json.dumps(words, indent=1), encoding='utf-8')
print(f'estimated timing: {len(lines)} lines, {len(words)} words, {dur:.2f} s → data/lines.json, data/words.json')
