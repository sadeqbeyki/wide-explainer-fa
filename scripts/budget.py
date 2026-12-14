"""Word budget for a video's length, BEFORE and WHILE writing the script (known-issues row 13).

  node scripts/wide.mjs py scripts/budget.py --minutes 12-15            how many words fit (before writing)
  node scripts/wide.mjs py scripts/budget.py <project> [--minutes 12-15] count the words of script.json now
  options: --wps N   words per second of the WHOLE video (speech + pauses + chapter cards + outro)
           --lang fa|en
           --flex M   extra minutes the person may grant ABOVE the top of --minutes when cutting would lower the quality
                      (known-issues row 32; rules in references/budget-flex.md). Without --flex the budget is hard.

The rate: Persian, voice of the channel owner, a real 15-minute video = 1895 spoken words in 921.75 s = 2.06 words/s over the
whole video (one measurement; another voice or pace needs --wps). When <project>/data/lines.json comes from a real recording,
the rate is measured from it instead. It only WARNS: it never cuts anything. Standard library only.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
import argparse, json, re, sys
from pathlib import Path

DEFAULT = {'fa': 2.06}; GUESS = 2.4        # words per second, whole video. 'fa' was measured; the guess for other languages was not
ap = argparse.ArgumentParser()
ap.add_argument('project', nargs='?'); ap.add_argument('--minutes', help='target, e.g. 12-15 or 10'); ap.add_argument('--wps', type=float); ap.add_argument('--lang'); ap.add_argument('--flex', type=float, help='extra minutes above the top of --minutes, only with the person\'s approval')
a = ap.parse_args()

def mmss(s): s = int(round(s)); return f'{s // 60}:{s % 60:02d}'
rng = None
if a.minutes:
    m = re.fullmatch(r'\s*(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*', a.minutes)
    if not m: sys.exit('--minutes must look like 12-15 or 10')
    lo = float(m.group(1)); hi = float(m.group(2) or m.group(1)); rng = (lo, hi)

S = None; lang = a.lang; rate = a.wps; why = '--wps'
if a.project:
    P = Path(a.project); S = json.loads((P / 'script.json').read_text(encoding='utf-8')); lang = lang or S.get('lang', 'fa')
    L = S['lines']; silent = {i for i, l in enumerate(L) if l.get('silent')}
    words = [0 if i in silent else len(l['text'].split()) for i, l in enumerate(L)]
    dl = P / 'data' / 'lines.json'
    if rate is None and dl.exists():
        D = json.loads(dl.read_text(encoding='utf-8'))
        if not D.get('estimated', False) and D.get('duration'):
            rate = sum(words) / D['duration']; why = 'measured on the real recording in data/lines.json'
lang = lang or 'fa'
if rate is None: rate = DEFAULT.get(lang, GUESS); why = ('measured on one real 15-minute video (one voice, one measurement)' if lang in DEFAULT else 'an UNMEASURED guess: give --wps')
print(f'rate: {rate:.2f} words/s of the whole video ({why})')

if rng:
    lo, hi = rng; print(f'target {lo:g}-{hi:g} min  →  about {int(lo * 60 * rate):,} to {int(hi * 60 * rate):,} spoken words (all chapters together, chapter-title lines excluded)')
    if a.flex: print(f'flex +{a.flex:g} min (only with the person\'s approval and a reason, see references/budget-flex.md)  →  up to {hi + a.flex:g} min = about {int((hi + a.flex) * 60 * rate):,} words')
if S is None:
    if not rng: sys.exit('give --minutes 12-15 and/or a project folder')
    sys.exit(0)

total = sum(words); est = total / rate
print(f'\nscript.json: {total:,} spoken words ≈ {mmss(est)} ({est / 60:.1f} min)')
ch = S.get('chapters') or [{'title': '-', 'line': 0}]
for k, c in enumerate(ch):
    end = ch[k + 1]['line'] if k + 1 < len(ch) else len(L); w = sum(words[c['line']:end])
    print(f'  {c["title"]:<28} {w:>5,} words  ≈ {mmss(w / rate)}  ({100 * w / max(total, 1):.0f}%)')
nums = sum(1 for i, l in enumerate(L) if i not in silent for w in l['text'].split() if re.search(r'\d', w))
if nums: print(f'\nnote: {nums} tokens contain digits; a number is read as several words, so the real count is a little higher')
if rng:
    lo, hi = rng; wlo, whi = lo * 60 * rate, hi * 60 * rate; wflex = (hi + (a.flex or 0)) * 60 * rate
    if total > wflex:
        top = f'{hi + (a.flex or 0):g}'
        print(f'\nWARNING: {int(total - wflex):,} words OVER the top of the {"flex " if a.flex else ""}target ({top} min). Ask the person what to cut BEFORE writing more; this tool cuts nothing.')
    elif total > whi:
        print(f'\nOVER the base target by {int(total - whi):,} words but INSIDE the flex (up to {hi + a.flex:g} min). Allowed only if the person approved the flex and each extra minute carries verified, sourced content the story or the ending needs (references/budget-flex.md); filler is cut, not kept.')
    elif total < wlo: print(f'\nUNDER the target: {int(wlo - total):,} words to reach {lo:g} min')
    else: print(f'\nWithin the target ({int(whi - total):,} words of room left to {hi:g} min)')
    if total > whi and not a.flex: print('If cutting would lower the quality, tell the person what each cut would lose and ask whether to grant a flex (run again with --flex M).')
