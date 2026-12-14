import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
"""Source verification (the channel's rule: every statistic is checked against its original source, named aloud, shown on screen).

  node scripts/wide.mjs py scripts/sources.py init     <project>     create sources.json (+ explains the fields)
  node scripts/wide.mjs py scripts/sources.py check    <project>     the GATE: static checks (add --online to also open every link); exit code 1 = do not record
  node scripts/wide.mjs py scripts/sources.py verify   <project>     open every link, look for the quote and the figure, write the result into sources.json
  node scripts/wide.mjs py scripts/sources.py describe <project>     the "sources" block for the YouTube description

sources.json -> { "sources": [ { "id": "s1", "figure": "54%", "claim": "...", "what_fa": "فراتحلیل", "say": "باند و دیپائولو", "show": "Bond & DePaulo",
                                 "who": "Bond CF, DePaulo BM", "year": 2006, "url": "https://...", "quote": "text copied from the page that contains the figure",
                                 "manual": false, "manual_note": "" } ] }
In script.json a line that states a figure lists its sources: "src": ["s1"] (or "nosrc": "why no source is needed", e.g. counting the video's own steps).
The gate fails when: a line has a figure but no src / nosrc · an id is unknown · a source misses a field · the figure is not in the quote · the SPOKEN name (say) is
not in the same line or the line before · the term that introduces the source (what_fa) is not said by its first use · a source is neither verified online nor confirmed manually
(manual = true + manual_note saying what was checked, e.g. a PDF or a paywalled page, by whom and when). A demo project ("demo": true in script.json) may use demo sources.
"""
import argparse, json, re, html, ssl, logging, urllib.request, urllib.error, datetime
from html.parser import HTMLParser
from pathlib import Path

REQ = ['id', 'figure', 'what_fa', 'say', 'who', 'year', 'url', 'quote']
NUMW = r'(?:صفر|دو|سه|چهار|پنج|شش|شیش|هفت|هشت|نه|ده|یازده|دوازده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|صد|دویست|سیصد|پانصد|هزار|میلیون|میلیارد)'
UNIT = r'(?:درصد|نفر|بار|برابر|سال|ماه|هفته|روز|ساعت|دقیقه|ثانیه|هزار|میلیون|میلیارد|دلار|تومان|ریال)'

def norm(s):
    s = str(s).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'))
    s = s.replace('ي', 'ی').replace('ك', 'ک').replace('\u200c', ' ').replace('\u200f', '').replace('\u200e', '')
    s = re.sub(r'[^\w%]+', ' ', s.lower(), flags=re.U); return re.sub(r'\s+', ' ', s).strip()

def has_figure(text):
    t = str(text).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789'))
    return bool(re.search(r'\d', t) or re.search(r'(?<![\w])' + NUMW + r'[\s‌،]+(?:و\s+' + NUMW + r'[\s‌،]+)*' + UNIT, t) or re.search(r'درصد|میلیون|میلیارد|هزار', t))

def load(P):
    f = P / 'sources.json'
    return json.loads(f.read_text(encoding='utf-8')) if f.exists() else None

class _Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.out = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'noscript'): self.skip += 1
        self.out.append(' ')
    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'noscript') and self.skip: self.skip -= 1
        self.out.append(' ')
    def handle_data(self, d):
        if not self.skip: self.out.append(d)

def html_text(raw_html):
    t = _Text()
    try: t.feed(raw_html); t.close()
    except Exception: pass
    return ''.join(t.out)

def squash(s):
    """Very tolerant form: letters and digits only (ignores spaces, hyphens, ~, >, ligatures, soft hyphens). Used only as a second chance."""
    import unicodedata
    s = unicodedata.normalize('NFKC', str(s)).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'))
    return re.sub(r'[\W_]+', '', s.lower().replace('\u00ad', ''), flags=re.U)

TLS_FALLBACK = {'used': False}
# Math fonts without a Unicode map: pypdf prints the glyph name instead of the symbol. Confirmed on Bridge & Paller 2012 (2026-12-09).
PDF_SYMBOLS = {'11011': '∼', '11022': '>', '11021': '<'}
PDF_UNKNOWN = {'codes': set()}
def pdf_symbols(txt):
    txt = re.sub(r'/H(11011|11022|11021)', lambda m: PDF_SYMBOLS[m.group(1)], txt)
    def unk(m): PDF_UNKNOWN['codes'].add(m.group(0)); return ' ¤ '      # unknown symbol: kept as a non-word mark, not as letters
    return re.sub(r'/H\d{5}', unk, txt)

def pdf_text(raw):
    """Text of a PDF if the optional `pypdf` package is installed (pip install pypdf); otherwise None → the person confirms by hand."""
    try:
        import io, pypdf
        logging.getLogger('pypdf').setLevel(logging.ERROR)
        rd = pypdf.PdfReader(io.BytesIO(raw))
        txt = ' '.join((pg.extract_text() or '') for pg in rd.pages[:80])
        txt = re.sub(r'-\s*\n\s*', '', txt)  # undo line-end hyphenation
        txt = pdf_symbols(txt)
        return txt if len(txt.strip()) > 200 else None
    except Exception:
        return None

def fetch(url):
    TLS_FALLBACK['used'] = False; PDF_UNKNOWN['codes'].clear()
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; wide-explainer-source-check)', 'Accept-Language': 'en,fa'})
    try:
        r = urllib.request.urlopen(req, timeout=25)
    except urllib.error.URLError as e:
        # Some university servers send an incomplete certificate chain: browsers repair it, Python on Windows does not.
        if isinstance(getattr(e, 'reason', None), ssl.SSLCertVerificationError):
            ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE
            r = urllib.request.urlopen(req, timeout=25, context=ctx); TLS_FALLBACK['used'] = True
        else: raise
    with r:
        ctype = r.headers.get('Content-Type', ''); raw = r.read(8_000_000); charset = r.headers.get_content_charset() or 'utf-8'
    if 'pdf' in ctype.lower() or raw[:4] == b'%PDF': return pdf_text(raw), 'pdf'
    return html_text(raw.decode(charset, errors='replace')), ctype

def verify(P, data):
    n_ok = 0
    for s in data['sources']:
        if s.get('demo'): continue
        r = {'date': datetime.date.today().isoformat()}
        try:
            text, kind = fetch(s['url'])
            if text is None: r.update(ok=False, note='PDF: could not read its text here (install pypdf: pip install pypdf in the kit env) , or it is scanned: open it, confirm the figure by hand, then set manual=true and write manual_note')
            else:
                page = norm(text); q, fig = norm(s['quote']), norm(s['figure'])
                sp, sq, sf = squash(text), squash(s['quote']), squash(s['figure'])
                if q and q in page and fig in q: r.update(ok=True, note='quote and figure found on the page')
                elif sq and sq in sp and sf in sq: r.update(ok=True, note='quote and figure found on the page (ignoring symbols/spacing/hyphens)')
                elif q and q in page: r.update(ok=False, note='quote found but it does not contain the figure')
                else: r.update(ok=False, note='quote NOT found on the page (page changed, paywall, or the quote is not exact)')
                if r['ok'] and PDF_UNKNOWN['codes'] and re.search(r'[=<>∼~±≈≤≥+×−]', s['quote']): r['note'] += ' · NOTE: this PDF has symbol(s) that could not be read (' + ', '.join(sorted(PDF_UNKNOWN['codes'])) + '): look at the symbol next to the figure in the PDF by eye'
                if r['ok'] and TLS_FALLBACK['used']: r['note'] += ' · NOTE: the site\'s TLS certificate chain could not be verified on this computer; content matched anyway'
        except Exception as e: r.update(ok=False, note=f'could not open the link: {type(e).__name__} {str(e)[:80]}')
        s['auto'] = r; n_ok += r['ok']
        print(('OK    ' if r['ok'] else 'FAIL  ') + f"{s['id']}  {s['url'][:70]}  → {r['note']}")
    (P / 'sources.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8'); return n_ok

def check(P, online=False):
    S = json.loads((P / 'script.json').read_text(encoding='utf-8')); data = load(P); errs, warns = [], []; demo = bool(S.get('demo'))
    if data is None:
        if any(has_figure(l.get('text', '')) and not l.get('nosrc') for l in S['lines']): errs.append('sources.json is missing but the script states figures (run: sources.py init)')
        data = {'sources': []}
    by = {s.get('id'): s for s in data['sources']}
    if online: verify(P, data)
    used = {}
    texts = [l.get('text', '') for l in S['lines']]
    for i, l in enumerate(S['lines']):
        ids = l.get('src', []); fig = has_figure(l.get('text', ''))
        if fig and not ids and not l.get('nosrc'): errs.append(f'line {i}: states a figure but has no "src" (or "nosrc": reason): «{l["text"][:50]}…»')
        for sid in ids:
            s = by.get(sid)
            if not s: errs.append(f'line {i}: unknown source id "{sid}"'); continue
            used.setdefault(sid, i)
            two = norm(texts[i] + ' ' + (texts[i - 1] if i else ''))
            if norm(s.get('say', '')) not in two: errs.append(f'line {i}: the source «{s.get("say")}» is not named aloud in this line or the one before it')
            # the figure said in the line must be in the quote
        if l.get('nosrc') and not str(l['nosrc']).strip(): errs.append(f'line {i}: empty "nosrc"')
    for sid, i in used.items():
        s = by[sid]; miss = [k for k in REQ if s.get(k) in (None, '', [])]
        if miss and not s.get('demo'): errs.append(f'{sid}: missing fields {miss}')
        if s.get('figure') and s.get('quote') and norm(s['figure']) not in norm(s['quote']): errs.append(f'{sid}: the figure «{s["figure"]}» is not inside the quote')
        if s.get('what_fa') and norm(s['what_fa']) not in norm(' '.join(texts[:i + 1])): errs.append(f'{sid}: the term «{s["what_fa"]}» (what kind of source it is) is not said by its first use (line {i})')
        if s.get('demo'):
            if not demo: errs.append(f'{sid}: demo source in a non-demo project')
            continue
        if s.get('manual'):
            if not str(s.get('manual_note', '')).strip(): errs.append(f'{sid}: manual=true needs manual_note (what was checked, by whom, when)')
        elif not (s.get('auto') or {}).get('ok'): errs.append(f'{sid}: not verified: run  sources.py verify  (or confirm by hand: manual=true + manual_note)')
        else:
            age = (datetime.date.today() - datetime.date.fromisoformat(s['auto']['date'])).days
            if age > 30: warns.append(f'{sid}: verified {age} days ago: run verify again before publishing')
    # known-issues 33: a sources.json copied over the project's file loses the `auto` results that `verify` stored in it,
    # and every source then reports «not verified» with no hint of the cause. Say it once, before the per-source errors.
    pending = [sid for sid in used if not by[sid].get('demo') and not by[sid].get('manual')]
    no_auto = [sid for sid in pending if not isinstance(by[sid].get('auto'), dict)]
    if len(no_auto) >= 2 and len(no_auto) * 2 > len(pending):
        errs.insert(0, f'verify results are missing for {len(no_auto)} of {len(pending)} sources that are not confirmed by hand: was sources.json replaced by a copy made before `verify` ran (or was `verify` never run)? Run  sources.py verify <project>  and then  check  again')
    unused = [s.get('id') for s in data['sources'] if s.get('id') not in used]
    if unused: warns.append(f'sources not used by any line: {unused}')
    if demo: warns.append('DEMO project: sources are placeholders, nothing was verified')
    for w in warns: print('WARN  ' + w)
    for e in errs: print('ERROR ' + e)
    print(f'SOURCES {"FAILED" if errs else "OK"}: {len(used)} sources used, {len(errs)} errors, {len(warns)} warnings'); return 1 if errs else 0

def init(P):
    f = P / 'sources.json'
    if f.exists(): print('sources.json already exists'); return
    f.write_text(json.dumps({'sources': [{'id': 's1', 'figure': '54%', 'claim': 'what the figure says, in one sentence', 'what_fa': 'فراتحلیل', 'say': 'how the narrator says the name', 'show': 'name as shown on the card', 'who': 'authors / organisation (full)', 'year': 2006, 'url': 'https://...', 'quote': 'exact text copied from the page that contains the figure', 'manual': False, 'manual_note': ''}]}, ensure_ascii=False, indent=2), encoding='utf-8'); print('created', f)

def describe(P):
    data = load(P) or {'sources': []}; S = json.loads((P / 'script.json').read_text(encoding='utf-8')); used = [sid for l in S['lines'] for sid in l.get('src', [])]
    print('منابع:'); seen = set()
    for sid in used:
        s = next((x for x in data['sources'] if x['id'] == sid), None)
        if s and sid not in seen: seen.add(sid); print(f"• {s['who']} ({s['year']}) — {s['claim'] if 'claim' in s else s['what_fa']} — {s['url']}")

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['init', 'check', 'verify', 'describe']); ap.add_argument('project'); ap.add_argument('--online', action='store_true'); a = ap.parse_args(); P = Path(a.project)
    if a.cmd == 'init': init(P)
    elif a.cmd == 'check': raise SystemExit(check(P, a.online))
    elif a.cmd == 'verify':
        d = load(P); raise SystemExit(0 if d and verify(P, d) == len([s for s in d['sources'] if not s.get('demo')]) else 1)
    else: describe(P)
