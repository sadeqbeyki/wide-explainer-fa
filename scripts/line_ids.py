import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
"""Give every script line a stable id, so that shots can say L('intro') instead of L(3) and survive added or removed lines.

  node scripts/wide.mjs py line_ids <project>            ids for lines that have none (l001, l002 ...; existing ids are kept)
  node scripts/wide.mjs py line_ids <project> --list     the table  number -> id -> text

In src/shots.js use L('l007'), Le('l007'), Wd('word', 'l007'), Ws('word', 'l007'). Numbers keep working; ids never shift.
"""
import argparse, json, shutil
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--list', action='store_true'); a = ap.parse_args()
P = Path(a.project); f = P / 'script.json'; S = json.loads(f.read_text(encoding='utf-8')); L = S['lines']
used = {l['id'] for l in L if l.get('id')}; n = max([int(i[1:]) for i in used if i[:1] == 'l' and i[1:].isdigit()] + [0]); added = 0
if not a.list:
    for l in L:
        if not l.get('id'): n += 1; l['id'] = f'l{n:03d}'; added += 1
    if added: shutil.copyfile(f, P / 'script.before-ids.json'); f.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{added} id(s) added, {len(L)} lines in all' + ('  (backup: script.before-ids.json)' if added else ''))
for i, l in enumerate(L): print(f"{i:3d}  {l.get('id', '-'):6s} {l['text'][:70]}")
