import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
"""The RECORDING PACK: what the person reads from while recording their voice, with every pause that the script needs marked.

  node scripts/wide.mjs py scripts/recording_sheet.py <project>

Writes renders/recording/recording-script.html (big RTL text with a font-size control and an auto-scroll, opens in any browser, works offline)
and renders/recording/recording-script.md (the same, printable). Pauses come from script.json: "gap" after a line (default 0.32 s: not shown),
and silent title lines ("silent": true: the card is only written on screen, the narrator says nothing and stays quiet for "hold" seconds, default 2.4).
Run it after the script is final and BEFORE the first render: the person records, gives the file back, then  words.py <proj> --audio rec.m4a.
"""
import argparse, html, json
from pathlib import Path

WPS = 2.06                      # spoken words per second, measured on one real 15-minute Persian video (see budget.py)
SHOW_PAUSE = 0.8                # pauses shorter than this are normal breathing: not marked
DG = '۰۱۲۳۴۵۶۷۸۹'
fa = lambda n: str(n).translate(str.maketrans('0123456789', DG))
def fmt_t(sec):
    m, s = divmod(int(round(sec)), 60); return f'{fa(m)}:{fa(str(s).zfill(2))}'
def sec_fa(x): return fa(('%g' % round(x, 1)))

def build(P):
    S = json.loads((P / 'script.json').read_text(encoding='utf-8')); L = S['lines']; dg = float(S.get('gap', 0.32))
    ch = sorted(S.get('chapters', []), key=lambda c: c['line']); starts = {c['line']: i for i, c in enumerate(ch)}
    blocks, cur, words_total, t = [], None, 0, 0.0; chapter_time = []
    for i, ln in enumerate(L):
        if i in starts or cur is None:
            title = ch[starts[i]]['title'] if i in starts else 'متن'; cur = {'title': title, 'items': [], 'words': 0, 't0': t}; blocks.append(cur)
        if ln.get('silent'):
            hold = float(ln.get('hold', 2.4)); cur['items'].append({'kind': 'silent', 'i': i, 'text': ln['text'], 'hold': hold}); t += hold; continue
        w = len(ln['text'].split()); gap = float(ln.get('gap', dg)); cur['words'] += w; words_total += w; t += w / WPS + gap
        cur['items'].append({'kind': 'line', 'i': i, 'text': ln['text'], 'pause': gap if gap >= SHOW_PAUSE else 0})
    for b in blocks: b['t1'] = None
    for a, b in zip(blocks, blocks[1:]): a['t1'] = b['t0']
    blocks[-1]['t1'] = t
    return S, blocks, words_total, t

def md(S, blocks, words, total):
    o = [f"# برگه‌ی ضبط: {S.get('title', '')}", '',
         f"- کل: **{fa(words)} کلمه** ، حدود **{fmt_t(total)}** (با مکث‌ها؛ برآورد با سرعت {sec_fa(WPS)} کلمه در ثانیه، سرعت واقعی خودتان فرق می‌کند)",
         '- ⏸ = مکث؛ همان‌قدر ساکت بمانید. ▢ = عنوانی که فقط روی تصویر می‌آید: **نخوانید**، فقط ساکت بمانید.',
         '- یک فایل صدا (یا یک فایل برای هر فصل). اگر جمله‌ای را اشتباه گفتید، جمله را از اول دوباره بگویید و بخش اشتباه را بعداً از فایل صوتی ببرید: اسکریپت با آنچه گفته شده مقایسه می‌شود (`data/spoken_diff.txt`).', '']
    for b in blocks:
        o += [f"## {b['title']}  ·  {fa(b['words'])} کلمه  ·  از {fmt_t(b['t0'])} تا حدود {fmt_t(b['t1'])}", '']
        for it in b['items']:
            if it['kind'] == 'silent': o += [f"> ▢ عنوان روی تصویر: «{it['text'].strip()}» — نخوانید؛ {sec_fa(it['hold'])} ثانیه ساکت بمانید", '']
            else:
                o.append(f"{fa(it['i'])}. {it['text']}")
                if it['pause']: o.append(f"   ⏸ {sec_fa(it['pause'])} ثانیه مکث")
                o.append('')
    return '\n'.join(o)

CSS = """:root{--bg:#fbfaf7;--fg:#1b1b1f;--mu:#6b6b73;--ac:#b9731b;--chip:#efe7d6;--sil:#e6eef7}@media(prefers-color-scheme:dark){:root{--bg:#14151a;--fg:#ececf0;--mu:#9a9aa5;--ac:#f2b33d;--chip:#2a2a33;--sil:#1d2a3b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font-family:Vazirmatn,Shabnam,Tahoma,'Segoe UI',sans-serif;line-height:2;direction:rtl}
header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--chip);padding:10px 20px;z-index:5;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0;flex:1 1 260px}header .m{color:var(--mu);font-size:14px}button,input{font:inherit}button{background:var(--chip);color:var(--fg);border:0;border-radius:8px;padding:4px 12px;cursor:pointer}
main{max-width:900px;margin:0 auto;padding:10px 20px 70vh}h2{font-size:.8em;color:var(--ac);border-bottom:2px solid var(--ac);margin:2.2em 0 .6em;padding-bottom:.2em}
p.l{margin:.15em 0;font-size:var(--fs,34px);line-height:1.9}p.l small{color:var(--mu);font-size:14px;margin-inline-end:.6em;font-family:Tahoma,sans-serif}
.p{display:inline-block;background:var(--chip);color:var(--ac);border-radius:999px;padding:0 .8em;font-size:20px;margin:.3em 0 .5em}.s{background:var(--sil);border-radius:12px;padding:.5em 1em;margin:.8em 0;font-size:22px;color:var(--mu)}.s b{color:var(--fg)}
@media print{header{position:static}main{padding-bottom:0}}"""
JS = """const r=document.documentElement;let fs=34;const set=()=>r.style.setProperty('--fs',fs+'px');
document.getElementById('up').onclick=()=>{fs+=4;set()};document.getElementById('dn').onclick=()=>{fs=Math.max(18,fs-4);set()};
let tm=null;const go=document.getElementById('go'),sp=document.getElementById('sp');go.onclick=()=>{if(tm){clearInterval(tm);tm=null;go.textContent='▶ پیمایش خودکار';return}go.textContent='⏸ توقف';tm=setInterval(()=>scrollBy(0,+sp.value),50)};"""

def html_page(S, blocks, words, total):
    h = [f"<!doctype html><html lang='fa' dir='rtl'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>برگه‌ی ضبط: {html.escape(S.get('title', ''))}</title><style>{CSS}</style></head><body>",
         f"<header><h1>برگه‌ی ضبط: {html.escape(S.get('title', ''))}</h1><span class='m'>{fa(words)} کلمه · حدود {fmt_t(total)} با مکث‌ها</span><button id='dn'>A−</button><button id='up'>A+</button><button id='go'>▶ پیمایش خودکار</button><input id='sp' type='range' min='1' max='8' value='2' title='سرعت'></header><main>",
         "<p class='m' style='color:var(--mu);font-size:16px'>⏸ مکث: همان‌قدر ساکت بمانید. ▢ عنوان روی تصویر: نخوانید. اشتباه کردید؟ جمله را از اول دوباره بگویید و بخش اشتباه را بعداً از فایل صوتی ببرید؛ متن گفته‌شده با اسکریپت مقایسه می‌شود.</p>"]
    for b in blocks:
        h.append(f"<h2>{html.escape(b['title'])} <span style='color:var(--mu);font-size:.8em'>· {fa(b['words'])} کلمه · از {fmt_t(b['t0'])}</span></h2>")
        for it in b['items']:
            if it['kind'] == 'silent': h.append(f"<div class='s'>▢ عنوان روی تصویر: <b>«{html.escape(it['text'].strip())}»</b>: نخوانید؛ {sec_fa(it['hold'])} ثانیه ساکت بمانید</div>")
            else:
                h.append(f"<p class='l'><small>{fa(it['i'])}</small>{html.escape(it['text'])}</p>")
                if it['pause']: h.append(f"<span class='p'>⏸ {sec_fa(it['pause'])} ثانیه</span>")
    h.append(f"</main><script>{JS}</script></body></html>"); return '\n'.join(h)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('project'); P = Path(ap.parse_args().project)
    S, blocks, words, total = build(P); out = P / 'renders' / 'recording'; out.mkdir(parents=True, exist_ok=True)
    (out / 'recording-script.md').write_text(md(S, blocks, words, total), encoding='utf-8'); (out / 'recording-script.html').write_text(html_page(S, blocks, words, total), encoding='utf-8')
    silent = sum(1 for b in blocks for it in b['items'] if it['kind'] == 'silent'); marked = sum(1 for b in blocks for it in b['items'] if it['kind'] == 'line' and it['pause'])
    print(f"{out / 'recording-script.html'}\n{words} words, about {fmt_t(total)} with pauses · {marked} marked pauses · {silent} silent title card(s) · {len(blocks)} chapters")
