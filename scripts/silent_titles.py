"""Make the chapter-title lines of script.json SILENT: the title is only written on the screen (chapter card), never spoken.

  node scripts/wide.mjs py scripts/silent_titles.py <project> [--hold 2.4]

It treats as a title line (1) the start line of every chapter after the first one, if it is short («فصل دوم: ...»), (2) any short line that looks like a
section title: «نتیجه‌گیری فصل N», «جمع‌بندی فصل N», «خلاصه‌ی فصل N» (or --pattern "<regex>"), (3) any line that already has "title": true, (4) the lines given with --lines 12,40.
For each of them it sets "silent": true and "nocap": true
and removes "gap". words.py then leaves that line out of the alignment and, where the recording has less than `hold` seconds of pause
there, adds silence (see the top of fa_align.py). The line stays in script.json, so every line number in src/shots.js stays the same.
Safe to run twice. Writes script.json (a copy of the old one goes to script.before-silent.json).
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
import argparse, json, re, shutil
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--hold', type=float, default=2.4, help='seconds of pause for the card (default 2.4)')
ap.add_argument('--pattern', default=None, help='regex: extra short lines to make silent (default: conclusion / summary headings)'); ap.add_argument('--lines', default='', help='line numbers, comma separated')
a = ap.parse_args(); P = Path(a.project); f = P / 'script.json'
S = json.loads(f.read_text(encoding='utf-8')); done = []; L = S['lines']
HEAD = re.compile(a.pattern or r'^\s*(?:نتیجه\W*گیری|جمع\W*بندی|خلاصه)(?:\W+(?:ی|ی\W+)?)?\s*فصل', re.U)
cand = {c['line'] for c in S.get('chapters', [])[1:]} | {i for i, l in enumerate(L) if l.get('title') or HEAD.search(l.get('text', ''))} | {int(x) for x in a.lines.split(',') if x.strip()}
for i in sorted(cand):
    ln = L[i]
    if ln.get('silent') or len(ln['text'].split()) > 8: continue
    ln['silent'] = True; ln['nocap'] = True; ln.pop('gap', None)
    if a.hold != 2.4: ln['hold'] = a.hold
    done.append((i, ln['text']))
if done:
    shutil.copyfile(f, P / 'script.before-silent.json'); f.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')
    print('silent title lines: ' + ', '.join(f'{i} ({t})' for i, t in done))
else: print('nothing to change (title lines are already silent, or they are long spoken lines)')
