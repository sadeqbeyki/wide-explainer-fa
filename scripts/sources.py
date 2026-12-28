import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
"""Source verification (the channel's rule: every statistic is checked against its original source, named aloud, shown on screen).

  node scripts/wide.mjs py scripts/sources.py init     <project>     create sources.json (+ explains the fields)
  node scripts/wide.mjs py scripts/sources.py check    <project>     the GATE: static checks (add --online to also open every link); exit code 1 = do not record
  node scripts/wide.mjs py scripts/sources.py verify   <project>     open every link, look for the quote and the figure, write the result into sources.json
  node scripts/wide.mjs py scripts/sources.py describe <project> [--compact]   the "sources" block for the YouTube description (--compact: grouped by kind, journal and year, one line each)
  node scripts/wide.mjs py scripts/sources.py handoff  <project>     list for the PERSON: every claim the machine could not confirm + its links (data/manual_check.md)
  node scripts/wide.mjs py scripts/sources.py claims   <project>     each line next to its source sentences (data/claims_review.md), to read by eye
  node scripts/wide.mjs py scripts/sources.py confirm  <project> <id> "what was checked"   record the person's hand confirmation (manual=true + manual_note)

sources.json -> { "sources": [ { "id": "s1", "figure": "54%", "claim": "...", "what_fa": "فراتحلیل", "say": ["باند و دیپائولو", "تیم پژوهشی", "دیگشون"],   (one name or a list of the wordings the narrator really uses) "show": "Bond & DePaulo",
                                 "who": "Bond CF, DePaulo BM", "year": 2006, "url": "https://...", "quote": "text copied from the page that contains the figure",
                                 "manual": false, "manual_note": "", "alt_urls": ["other link to the same paper/page"], "doi": "optional", "journal": "optional, for the description" } ] }
A source may carry "claims": [ {"id": "who", "kind": "who|what|where|group|denominator|other", "say": ["spoken wording"], "quote": "sentence of the source"} ];
a line lists the ones it states: "claims": ["s1:who"]. group and denominator claims are required in every line that states that source's figure.
With "requireClaims": true at the top of sources.json a used source without claims fails (else it warns; "noclaims": reason opts out).
In script.json a line that states a figure lists its sources: "src": ["s1"] (or "nosrc": "why no source is needed", e.g. counting the video's own steps).
The gate fails when: a line has a figure but no src / nosrc · an id is unknown · a source misses a field · the figure is not in the quote · the SPOKEN name (say) is
not in the same line or the line before · the term that introduces the source (what_fa) is not said by its first use · a source is neither verified online nor confirmed manually
(manual = true + manual_note saying what was checked, e.g. a PDF or a paywalled page, by whom and when). A demo project ("demo": true in script.json) may use demo sources.
"""
import argparse, hashlib, json, re, html, ssl, logging, urllib.request, urllib.error, urllib.parse, datetime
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

# ---- claims: the descriptive statements about a study (who / what / where / group / denominator), each with its own sentence from the source
KINDS = {'who', 'what', 'where', 'group', 'denominator', 'other'}
ALWAYS = {'group', 'denominator'}      # these must be spoken whenever a line states that source's figure
def qkey(quote): return hashlib.sha1(squash(quote).encode('utf-8')).hexdigest()[:12]   # an edited quote counts as not verified again
def as_list(v): return v if isinstance(v, list) else [v] if v else []
def said(forms, spoken): return any(norm(f) and f' {norm(f)} ' in f' {spoken} ' for f in as_list(forms))   # whole words only
def claim_ok(s, c):
    if c.get('manual'): return bool(str(c.get('manual_note', '')).strip())
    return bool(c.get('quote')) and qkey(c['quote']) in ((s.get('auto') or {}).get('claims') or [])
def claims_of(s): return [c for c in s.get('claims') or [] if isinstance(c, dict)]
def quote_in(views, quote):
    q, sq = norm(quote), squash(quote)
    return bool(q) and any(q in norm(v) or sq in squash(v) for v in views)

def check_claims(S, data, by, used, errs, warns):
    texts = [l.get('text', '') for l in S['lines']]
    for i, l in enumerate(S['lines']):
        spoken = norm((texts[i - 1] if i else '') + ' ' + texts[i])
        for ref in l.get('claims') or []:
            sid, _, cid = str(ref).partition(':'); s = by.get(sid); c = next((c for c in claims_of(s or {}) if c.get('id') == cid), None)
            if not c: errs.append(f'line {i}: unknown claim "{ref}" (write it as "sourceId:claimId")'); continue
            if sid not in (l.get('src') or []): errs.append(f'line {i}: claim {ref} is listed but "{sid}" is not in this line\'s "src"')
            if not said(c.get('say'), spoken): errs.append(f'line {i}: claim {ref} ({c.get("kind")}) is not said as sourced: expected one of «{" / ".join(map(str, as_list(c.get("say"))))}» in this line or the one before')
        if has_figure(texts[i]):
            for sid in l.get('src') or []:
                for c in claims_of(by.get(sid) or {}):
                    if c.get('kind') in ALWAYS and not said(c.get('say'), spoken): errs.append(f'line {i}: states the figure of {sid} without its {c.get("kind")} «{" / ".join(map(str, as_list(c.get("say"))))}» (wrong group or denominator?)')
    for sid in used:
        s = by[sid]
        if s.get('demo'): continue
        if not claims_of(s):
            if not str(s.get('noclaims', '')).strip(): (errs if data.get('requireClaims') else warns).append(f'{sid}: no "claims" (who / what / where / group / denominator): descriptive statements about it are not checked (or give "noclaims": reason)')
            continue
        ids = [c.get('id') for c in claims_of(s)]
        if len(set(ids)) != len(ids): errs.append(f'{sid}: two claims have the same id')
        for c in claims_of(s):
            ref = f'{sid}:{c.get("id")}'
            if not c.get('id') or c.get('kind') not in KINDS or not as_list(c.get('say')) or not c.get('quote'): errs.append(f'{ref}: a claim needs id, kind ({" | ".join(sorted(KINDS))}), say and quote'); continue
            if not claim_ok(s, c): errs.append(f'{ref}: claim not verified: «{c["quote"][:60]}» was not found on the page (run verify, or confirm ... {ref})')
            if c.get('kind') not in ALWAYS and not any(ref in (l.get('claims') or []) for l in S['lines']): warns.append(f'{ref}: no line lists this claim')

def claims_review(P):
    """A sheet to read line by line: what the narrator says next to what the source says. The machine matches wordings only, never meaning."""
    S = json.loads((P / 'script.json').read_text(encoding='utf-8')); data = load(P) or {'sources': []}; by = {s.get('id'): s for s in data['sources']}
    out = ['# بازبینی ادعاها (خط به خط)', '', 'برنامه فقط وجودِ عبارت‌ها را می‌سنجد، نه معنا را. هر خط را با جمله‌ی منبع مقایسه کن: چه کسی، چه چیزی، کجا، کدام گروه، از چند تا.', '']
    for i, l in enumerate(S['lines']):
        out.append(f"## خط {i}{' (' + l['id'] + ')' if l.get('id') else ''}"); out.append(l.get('text', ''))
        if not l.get('src'): out.append('- بدون منبع' + (f" ({l['nosrc']})" if l.get('nosrc') else ': اگر درباره‌ی یک پژوهش چیزی می‌گوید، src بده')); out.append(''); continue
        for sid in l['src']:
            s = by.get(sid) or {}; out.append(f"- منبع {sid}: «{s.get('quote', '')}»")
            for c in claims_of(s): out.append(f"  - {c.get('kind')}: {' / '.join(map(str, as_list(c.get('say'))))}  ⇐ «{c.get('quote', '')}»  [{'تأیید' if claim_ok(s, c) else 'تأیید نشده'}]")
        out.append('')
    (P / 'data').mkdir(exist_ok=True); f = P / 'data' / 'claims_review.md'; f.write_text('\n'.join(out), encoding='utf-8'); print(f'{f}  ({len(S["lines"])} lines)')

def load(P):
    f = P / 'sources.json'
    return json.loads(f.read_text(encoding='utf-8')) if f.exists() else None

INLINE = {'a', 'abbr', 'b', 'bdi', 'bdo', 'cite', 'code', 'em', 'font', 'i', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'u'}
class _Text(HTMLParser):
    """Page text. Inline tags (<i>, <span>, <a> ...) add NO space, so a word split by markup stays one word; block tags add one.
    drop_sup=True also drops <sup>/<sub>: journal pages put reference numbers there («deception,<sup>12</sup> and»), which are not in the quote."""
    def __init__(self, drop_sup=False):
        super().__init__(convert_charrefs=True); self.out = []; self.skip = 0; self.sup = 0; self.drop_sup = drop_sup
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'noscript', 'template'): self.skip += 1
        if self.drop_sup and tag in ('sup', 'sub'): self.sup += 1
        if tag not in INLINE: self.out.append(' ')
    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'noscript', 'template') and self.skip: self.skip -= 1
        if self.drop_sup and tag in ('sup', 'sub') and self.sup: self.sup -= 1
        if tag not in INLINE: self.out.append(' ')
    def handle_data(self, d):
        if not self.skip and not self.sup: self.out.append(d)

def html_text(raw_html, drop_sup=False):
    t = _Text(drop_sup)
    try: t.feed(raw_html); t.close()
    except Exception: pass
    return ''.join(t.out)

CITE = re.compile(r'\[\s*\d+(?:\s*[,–\-]\s*\d+)*\s*\]|\(\s*\d+(?:\s*[,–\-]\s*\d+)*\s*\)')
def page_views(raw_html):
    """Several readings of the same page, from the literal one to the one without reference markers, so a quote copied from the reading text still matches."""
    a = html_text(raw_html); b = html_text(raw_html, drop_sup=True)
    return [a, b, CITE.sub(' ', b)]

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

BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
BROWSER_HEADERS = {'User-Agent': BROWSER_UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf;q=0.8,*/*;q=0.7', 'Accept-Language': 'en-US,en;q=0.9,fa;q=0.8', 'Upgrade-Insecure-Requests': '1'}
BLOCK_HTTP = (401, 403, 429, 451, 503)
CHALLENGE = re.compile(r'just a moment|enable javascript|checking your browser|preparing to download|access denied|captcha|verify you are (?:a )?human|are you a robot', re.I)

def chrome_path():
    import os, shutil
    c = os.environ.get('CHROME')
    if c and Path(c).exists(): return c
    homes = [os.environ.get('WIDE_EXPLAINER_HOME'), os.environ.get('TOOLEMI_HOME'), str(Path.home() / '.toolemi'), str(Path.home() / '.wide-explainer')]
    for h in filter(None, homes):
        try:
            q = (Path(h) / 'chrome-path').read_text(encoding='utf-8').strip()
            if q and Path(q).exists(): return q
        except Exception: pass
    for n in ('google-chrome', 'chromium', 'chromium-browser', 'chrome', 'msedge'):
        w = shutil.which(n)
        if w: return w
    for f in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'):
        if Path(f).exists(): return f
    return None

def chrome_dom(url):
    """The page as a real (headless) browser sees it, scripts run. For sites that answer 403 to a plain program or hide the text behind JavaScript. None if there is no Chrome."""
    import os, subprocess, tempfile
    c = chrome_path()
    if not c: return None
    with tempfile.TemporaryDirectory() as prof:
        args = [c, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={prof}', '--virtual-time-budget=20000', '--dump-dom', url]
        if hasattr(os, 'getuid') and os.getuid() == 0: args.insert(1, '--no-sandbox')
        try: r = subprocess.run(args, capture_output=True, timeout=90)
        except Exception: return None
    out = r.stdout.decode('utf-8', errors='replace')
    return out if len(out) > 200 else None

PAGES = {}      # good pages of this run: one download serves every source that cites it (a site may answer the 9th request with a bot check)
def fetch(url):
    """fetch_fresh, remembered per link when the answer is a real page (short answers are asked for again)."""
    if url in PAGES:
        result, tls, codes = PAGES[url]; TLS_FALLBACK['used'] = tls; PDF_UNKNOWN['codes'].clear(); PDF_UNKNOWN['codes'].update(codes); return result
    result = fetch_fresh(url)
    if result[0] is not None and result[2].get('chars', 0) >= 3000: PAGES[url] = (result, TLS_FALLBACK['used'], set(PDF_UNKNOWN['codes']))
    return result

def fetch_fresh(url):
    """-> (text, kind, info). info = {'via': 'http' | 'chrome', 'chars': n, 'views': [alternative readings of an HTML page], 'why': ...}"""
    TLS_FALLBACK['used'] = False; PDF_UNKNOWN['codes'].clear()
    req = urllib.request.Request(url, headers=BROWSER_HEADERS); info = {'via': 'http', 'views': None}
    raw = ctype = charset = None
    try:
        try: r = urllib.request.urlopen(req, timeout=25)
        except urllib.error.URLError as e:
            # Some university servers send an incomplete certificate chain: browsers repair it, Python on Windows does not.
            if isinstance(getattr(e, 'reason', None), ssl.SSLCertVerificationError):
                ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE
                r = urllib.request.urlopen(req, timeout=25, context=ctx); TLS_FALLBACK['used'] = True
            else: raise
        with r:
            ctype = r.headers.get('Content-Type', ''); raw = r.read(8_000_000); charset = r.headers.get_content_charset() or 'utf-8'
    except urllib.error.HTTPError as e:
        if e.code not in BLOCK_HTTP: raise
        info['why'] = f'HTTP {e.code} for a plain program'
    if raw is not None:
        if 'pdf' in ctype.lower() or raw[:4] == b'%PDF': t = pdf_text(raw); info['chars'] = len(t or ''); return t, 'pdf', info
        page = raw.decode(charset, errors='replace'); views = page_views(page); text = views[0]
        if len(text.strip()) >= 600 and not CHALLENGE.search(text[:3000]):
            info.update(chars=len(text), views=views); return text, ctype, info
        info['why'] = f'the page text is very short ({len(text.strip())} characters) or looks like a bot check / JavaScript page'
    dom = chrome_dom(url)           # second chance: a real browser
    if dom is None:
        if raw is None: raise urllib.error.HTTPError(url, 403, 'blocked for a plain program and no Chrome found (run: node scripts/wide.mjs doctor)', None, None)
        info.update(chars=len(text), views=views); return text, ctype, info
    views = page_views(dom); info.update(via='chrome', chars=len(views[0]), views=views); return views[0], 'text/html', info

def near_match(page_norm, quote_norm):
    """The stretch of the page that is closest to the quote: (coverage 0..1, quote words missing from that stretch). Anchored on 3-word groups, so it stays fast on long pages."""
    import difflib
    pt, qt = page_norm.split(), quote_norm.split()
    if len(qt) < 5 or len(pt) < 5: return 0, []
    idx = {}
    for i in range(len(pt) - 2): idx.setdefault(tuple(pt[i:i + 3]), []).append(i)
    starts = set()
    for k in list(range(0, min(len(qt) - 2, 12))) + list(range(max(0, len(qt) - 14), len(qt) - 2)):
        for i in idx.get(tuple(qt[k:k + 3]), [])[:20]: starts.add(max(i - k, 0))
    best = (0, [])
    for st in starts:
        w = pt[st:st + int(len(qt) * 1.3) + 4]; sm = difflib.SequenceMatcher(None, qt, w, autojunk=False)
        hit = set()
        for m in sm.get_matching_blocks(): hit.update(range(m.a, m.a + m.size))
        cov = len(hit) / len(qt)
        if cov > best[0]: best = (cov, [qt[i] for i in range(len(qt)) if i not in hit])
    return best

def verify_one(s, url):
    """One try on one link -> {'ok', 'note', 'date', ...}"""
    r = {'date': datetime.date.today().isoformat(), 'url': url}
    try:
        text, kind, info = fetch(url)
        if text is None: r.update(ok=False, note='PDF: could not read its text here (install pypdf: pip install pypdf in the kit env) , or it is scanned: open it, confirm the figure by hand, then set manual=true and write manual_note')
        else:
            q, fig = norm(s['quote']), norm(s['figure']); sq, sf = squash(s['quote']), squash(s['figure'])
            views = info.get('views') or [text]; hit = None
            for n, v in enumerate(views):
                page = norm(v)
                if q and q in page and fig in q: hit = ('quote and figure found on the page' + (' (reference numbers ignored)' if n else ''), True); break
                if sq and sq in squash(v) and sf in sq: hit = ('quote and figure found on the page (ignoring symbols/spacing/hyphens' + (', reference numbers' if n else '') + ')', True); break
            if hit: r.update(ok=True, note=hit[0])
            elif any(q and q in norm(v) for v in views): r.update(ok=False, note='quote found but it does not contain the figure')
            else:
                cov, missing = near_match(norm(views[1] if len(views) > 1 else views[0]), q)
                if cov >= 0.85: r.update(ok=False, near=round(cov, 2), note=(f'quote is {cov:.0%} on the page: these quote words are NOT there: ' + ' '.join(missing[:10]) if missing else 'every quote word is on the page, but the page has extra words inside the sentence (or the order differs)') + ' | copy the sentence again from the page (or confirm by hand: manual=true + manual_note)')
                else: r.update(ok=False, note='quote NOT found on the page (page changed, paywall, or the quote is not exact)')
                if info.get('chars', 0) < 3000: r['note'] += f' | the page text is only {info.get("chars", 0)} characters: probably a bot check, paywall or JavaScript page'
            if info.get('via') == 'chrome': r['note'] += ' · read with headless Chrome (a plain request was refused or empty)'
            if claims_of(s): r['claims'] = [qkey(c['quote']) for c in claims_of(s) if c.get('quote') and quote_in(views, c['quote'])]
            page_all = views[0]      # a link that leads to the wrong paper: the entry's year / DOI should appear on the page that was read
            real_page = r['ok'] or info.get('chars', 0) >= 3000      # a bot-check page says nothing about the year or DOI
            if real_page and s.get('year') and str(s['year']) not in page_all: r['year_warn'] = True; r['note'] += f" · WARN: the year {s['year']} does not appear on this page: is it the right paper/edition?"
            if real_page and s.get('doi') and str(s['doi']).lower().replace('https://doi.org/', '') not in page_all.lower(): r['doi_warn'] = True; r['note'] += f" · WARN: the DOI {s['doi']} does not appear on this page"
            if r['ok'] and PDF_UNKNOWN['codes'] and re.search(r'[=<>∼~±≈≤≥+×−]', s['quote']): r['note'] += ' · NOTE: this PDF has symbol(s) that could not be read (' + ', '.join(sorted(PDF_UNKNOWN['codes'])) + '): look at the symbol next to the figure in the PDF by eye'; r['eye'] = True
            if r['ok'] and TLS_FALLBACK['used']: r['note'] += ' · NOTE: the site\'s TLS certificate chain could not be verified on this computer; content matched anyway'
    except Exception as e: r.update(ok=False, note=f'could not open the link: {type(e).__name__} {str(e)[:80]}')
    return r

RETRY_NOTE = re.compile(r'could not open the link|NOT found|characters: probably', re.I)
def verify_source(s):
    """every link of one source -> the result to store in s['auto']"""
    import time
    urls = [s['url']] + [u for u in (s.get('alt_urls') or []) if u and u != s['url']]; tries = []
    for k, url in enumerate(urls):                       # the main link first, then every alternative link (list a PDF first, the page as an alternative)
        r = verify_one(s, url)
        if not r['ok'] and RETRY_NOTE.search(r['note']):  # a page that answered wrongly once (bot check, slow server) gets one more try
            time.sleep(2); r2 = verify_one(s, url)
            if r2['ok']: r2['note'] += ' · passed on the second try'
            r = r2 if r2['ok'] else {**r, 'note': r['note'] + ' · failed twice'}
        tries.append((url, r))
        if r['ok']:
            if k and not any(x[1]['ok'] for x in tries[:-1]): r['note'] += f' · read from alt_urls[{k - 1}]'
            if len({x for _, t_ in tries for x in t_.get('claims', [])}) >= len({qkey(c['quote']) for c in claims_of(s) if c.get('quote')}): break   # else: look for the missing claim sentences on the other links
    r = next((t_ for _, t_ in tries if t_['ok']), tries[0][1])
    found = sorted({x for _, t_ in tries for x in t_.get('claims', [])})
    if claims_of(s): r = {**r, 'claims': found, 'date': r.get('date')}
    if not r['ok'] and len(tries) > 1: r = {**r, 'note': r['note'] + f' · {len(tries) - 1} alternative link(s) also failed'}
    return r

def verify(P, data):
    PAGES.clear(); real = [s for s in data['sources'] if not s.get('demo')]
    res = {id(s): verify_source(s) for s in real}
    for s in real:          # a link that failed early may have answered properly later in the run: judge those sources again
        if not res[id(s)]['ok'] and any(u in PAGES for u in [s['url'], *(s.get('alt_urls') or [])]): res[id(s)] = verify_source(s)
    n_ok = n_hand = 0
    for s in real:
        r = s['auto'] = res[id(s)]; n_ok += r['ok']
        hand = not r['ok'] and s.get('manual') and str(s.get('manual_note', '')).strip(); n_hand += bool(hand)
        if hand: print(f"HAND  {s['id']}  confirmed by hand earlier; the automatic check still cannot: {r['note']}")
        else: print(('OK    ' if r['ok'] else 'FAIL  ') + f"{s['id']}  {s['url'][:70]}  → {r['note']}")
        for c in claims_of(s):
            if not c.get('manual'): print(('OK    ' if claim_ok(s, c) else 'FAIL  ') + f"{s['id']}:{c.get('id')}  claim sentence {'found' if claim_ok(s, c) else 'NOT found'}")
    print(f'VERIFY: {n_ok} automatic, {n_hand} confirmed by hand, {len(real) - n_ok - n_hand} still open' + ('  (run: sources.py handoff)' if len(real) > n_ok + n_hand else ''))
    (P / 'sources.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8'); return n_ok + n_hand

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
            names = s.get('say') if isinstance(s.get('say'), list) else [s.get('say', '')]      # `say` may list every wording the narrator uses
            if not any(norm(n) and norm(n) in two for n in names): errs.append(f'line {i}: the source «{" / ".join(map(str, names))}» is not named aloud in this line or the one before it (add the wording you used to "say": it can be a list)')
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
    check_claims(S, data, by, used, errs, warns)
    unused = [s.get('id') for s in data['sources'] if s.get('id') not in used]
    if unused: warns.append(f'sources not used by any line: {unused}')
    if demo: warns.append('DEMO project: sources are placeholders, nothing was verified')
    for sid in dict.fromkeys(used):
        au = (by.get(sid) or {}).get('auto') or {}
        if au.get('year_warn'): warns.append(f"{sid}: the year {by[sid].get('year')} was not found on the page that was read (check that the link is the right paper)")
        if au.get('doi_warn'): warns.append(f"{sid}: the DOI {by[sid].get('doi')} was not found on the page that was read")
    for w in warns: print('WARN  ' + w)
    for e in errs: print('ERROR ' + e)
    if any('not verified' in e for e in errs): print('HINT  sources that could not be confirmed automatically go to the person with their links:  sources.py handoff <project>')
    print(f'SOURCES {"FAILED" if errs else "OK"}: {len(used)} sources used, {len(errs)} errors, {len(warns)} warnings'); return 1 if errs else 0

def scholar(q): return 'https://scholar.google.com/scholar?q=' + urllib.parse.quote(' '.join(str(q).split()[:18]))

def handoff(P):
    """HAND-OFF: everything the machine could NOT confirm, as a list the person can check by hand:
    the narrator's text that states the claim + every link + the exact quote to look for + why the automatic check stopped.
    Written to <project>/data/manual_check.md and printed. Claude gives this list to the person (never skips, never guesses, never marks it confirmed itself)."""
    S = json.loads((P / 'script.json').read_text(encoding='utf-8')); data = load(P) or {'sources': []}
    lines_of = {}
    for i, l in enumerate(S['lines']):
        for sid in l.get('src', []): lines_of.setdefault(sid, []).append((i, l.get('text', '')))
    out, n = [], 0
    for s in data['sources']:
        if s.get('demo') or s.get('manual'): continue
        auto = s.get('auto') or {}
        eye = auto.get('ok') and auto.get('eye')
        if auto.get('ok') and not eye: continue
        n += 1
        if eye: why = 'الگوریتم متن را پیدا کرد، اما یک نماد ریاضی داخل PDF خوانده نشد؛ نماد کنار عدد را با چشم نگاه کن. ' + auto.get('note', '')
        elif not auto: why = 'هنوز بررسی خودکار اجرا نشده (یا نتیجه‌اش از sources.json پاک شده؛ sources.py verify را اجرا کن).'
        else: why = auto.get('note', 'نامشخص')
        links = [s.get('url', '')] + list(s.get('alt_urls') or [])
        if s.get('doi'): links.append('https://doi.org/' + str(s['doi']).replace('https://doi.org/', ''))
        links = [u for i, u in enumerate(links) if u and u not in links[:i]]
        out.append(f"### {s['id']} — {s.get('who', '')} ({s.get('year', '')})")
        out.append(f"- **چرا دستی؟** {why}")
        if lines_of.get(s['id']):
            out.append('- **متنی که در ویدیو گفته می‌شود و به این منبع تکیه دارد:**')
            for i, tx in lines_of[s['id']]: out.append(f"  - (خط {i}) {tx}")
        out.append(f"- **ادعا:** {s.get('claim', '')}")
        out.append(f"- **عددِ مورد نظر:** {s.get('figure', '')}")
        out.append(f"- **جمله‌ی دقیقِ منبع (در صفحه یا PDF با Ctrl+F دنبالش بگرد):** «{s.get('quote', '')}»")
        out.append('- **لینک‌ها:**')
        for u in links: out.append(f"  - {u}")
        out.append(f"  - جست‌وجوی همان جمله در Google Scholar: {scholar(s.get('quote', ''))}")
        out.append('- **اگر درست بود:** بنویس «' + s['id'] + ' تأیید شد» (و اگر لینک بهتری دیدی بفرست)؛ Claude `manual=true` و `manual_note` را ثبت می‌کند. **اگر عدد یا جمله فرق داشت:** بنویس چه دیدی تا متن ویدیو اصلاح شود.')
        out.append('')
    for s in data['sources']:
        if s.get('demo'): continue
        for c in claims_of(s):
            if claim_ok(s, c): continue
            n += 1; ref = f"{s['id']}:{c.get('id')}"
            out += [f"### {ref} — ادعای توصیفی ({c.get('kind')})", f"- **گفته می‌شود:** {' / '.join(map(str, as_list(c.get('say'))))}", f"- **جمله‌ی منبع:** «{c.get('quote', '')}»", f"- **لینک:** {s.get('url', '')}", f'- **اگر درست بود:** بنویس «{ref} تأیید شد».', '']
    head = '# موارد نیازمند تأیید دستی\n\n' + (f'{n} منبع را خودکار نتوانستم تأیید کنم. برای هر کدام: متنی که باید تأیید شود + لینک‌ها آمده است.\n' if n else 'همه‌ی منبع‌ها یا خودکار تأیید شده‌اند یا دستی تأیید شده‌اند؛ چیزی برای بررسی نیست.\n') + '\n'
    txt = head + '\n'.join(out)
    (P / 'data').mkdir(exist_ok=True); (P / 'data' / 'manual_check.md').write_text(txt, encoding='utf-8')
    print(txt); print(f'HANDOFF: {n} source(s) need a human check (list saved in data/manual_check.md)'); return n

def confirm(P, sid, note):
    """Record a human confirmation: manual=true + manual_note (what was checked, by whom, when). Only after the person said so."""
    data = load(P); ref = sid; sid, _, cid = sid.partition(':'); s = next((x for x in (data or {'sources': []})['sources'] if x.get('id') == sid), None)
    if not s: raise SystemExit(f'unknown source id {sid}')
    if cid:
        s = next((c for c in claims_of(s) if c.get('id') == cid), None)
        if not s: raise SystemExit(f'unknown claim {ref}')
        sid = ref
    s['manual'] = True; s['manual_note'] = f"{note} (تأیید دستی توسط صاحب کانال، {datetime.date.today().isoformat()})"
    (P / 'sources.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8'); print(f'{sid}: confirmed by hand → {s["manual_note"]}')

def init(P):
    f = P / 'sources.json'
    if f.exists(): print('sources.json already exists'); return
    f.write_text(json.dumps({'requireClaims': True, 'sources': [{'claims': [{'id': 'who', 'kind': 'who', 'say': ['the wording the narrator uses'], 'quote': 'the sentence of the source that proves it'}], 'id': 's1', 'figure': '54%', 'claim': 'what the figure says, in one sentence', 'what_fa': 'فراتحلیل', 'say': ['how the narrator says the name', 'another wording he/she uses'], 'show': 'name as shown on the card', 'who': 'authors / organisation (full)', 'year': 2006, 'url': 'https://...', 'quote': 'exact text copied from the page that contains the figure', 'manual': False, 'manual_note': ''}]}, ensure_ascii=False, indent=2), encoding='utf-8'); print('created', f)

def describe(P, compact=False):
    data = load(P) or {'sources': []}; S = json.loads((P / 'script.json').read_text(encoding='utf-8')); used = [sid for l in S['lines'] for sid in l.get('src', [])]
    by = {x['id']: x for x in data['sources']}; seen = []
    for sid in used:
        if sid in by and sid not in seen: seen.append(sid)
    out = ['منابع:']
    def done():
        print('\n'.join(out)); n = len('\n'.join(out))
        print(f"sources block: {n} characters. YouTube allows 5000 for the WHOLE description (hook, chapters, hashtags too){': TOO LONG' if n > 5000 else ': little room left, count the whole description' if n > 4000 else ''}", file=_s.stderr)
    if not compact:
        for sid in seen: s = by[sid]; out.append(f"• {s['who']} ({s['year']}) — {s['claim'] if 'claim' in s else s['what_fa']} — {s['url']}")
        return done()
    groups = {}
    for sid in seen: groups.setdefault(by[sid].get('what_fa', ''), []).append(by[sid])
    for kind, items in groups.items():
        out.append(f"\n{kind}:")
        for s in sorted(items, key=lambda x: (str(x.get('who', '')), str(x.get('year', '')))):
            j = f" · {s['journal']}" if s.get('journal') else ''
            out.append(f"• {s['who']} ({s['year']}){j} — {s.get('url', '')}")
    done()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['init', 'check', 'verify', 'describe', 'handoff', 'confirm', 'claims']); ap.add_argument('project'); ap.add_argument('extra', nargs='*'); ap.add_argument('--online', action='store_true'); ap.add_argument('--compact', action='store_true'); a = ap.parse_args(); P = Path(a.project)
    if a.cmd == 'init': init(P)
    elif a.cmd == 'check': raise SystemExit(check(P, a.online))
    elif a.cmd == 'verify':
        d = load(P); n = verify(P, d) if d else 0; real = [s for s in (d or {}).get('sources', []) if not s.get('demo')]
        raise SystemExit(0 if d and n == len(real) and all(claim_ok(s, c) for s in real for c in claims_of(s)) else 1)
    elif a.cmd == 'claims': claims_review(P)
    elif a.cmd == 'handoff': raise SystemExit(0 if handoff(P) == 0 else 2)
    elif a.cmd == 'confirm':
        if len(a.extra) < 2: raise SystemExit('usage: sources.py confirm <project> <id> "what was checked"')
        confirm(P, a.extra[0], ' '.join(a.extra[1:]))
    else: describe(P, a.compact)
