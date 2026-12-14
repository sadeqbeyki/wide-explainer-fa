"""Make the chapter-title lines of script.json SILENT: the title is only written on the screen (chapter card), never spoken.

  node scripts/wide.mjs py scripts/silent_titles.py <project> [--hold 2.4]

For every chapter after the first one whose start line is a short title line («فصل دوم: ...») it sets "silent": true and "nocap": true
and removes "gap". words.py then leaves that line out of the alignment and, where the recording has less than `hold` seconds of pause
there, adds silence (see the top of fa_align.py). The line stays in script.json, so every line number in src/shots.js stays the same.
Safe to run twice. Writes script.json (a copy of the old one goes to script.before-silent.json).
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
import argparse, json, shutil
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--hold', type=float, default=2.4, help='seconds of pause for the card (default 2.4)')
a = ap.parse_args(); P = Path(a.project); f = P / 'script.json'
S = json.loads(f.read_text(encoding='utf-8')); done = []
for c in S.get('chapters', [])[1:]:
    ln = S['lines'][c['line']]
    if ln.get('silent') or len(ln['text'].split()) > 8: continue
    ln['silent'] = True; ln['nocap'] = True; ln.pop('gap', None)
    if a.hold != 2.4: ln['hold'] = a.hold
    done.append((c['line'], ln['text']))
if done:
    shutil.copyfile(f, P / 'script.before-silent.json'); f.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')
    print('silent title lines: ' + ', '.join(f'{i} ({t})' for i, t in done))
else: print('nothing to change (title lines are already silent, or a chapter start line is a long spoken line)')
