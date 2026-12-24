"""Word draft (.docx) -> script.json, with the stage directions split from the spoken text.

  node scripts/wide.mjs py import_docx <draft.docx> <project>           preview: writes data/import_report.md and data/script.imported.json only
  node scripts/wide.mjs py import_docx <draft.docx> <project> --apply   replaces script.json (the old one is kept as script.before-import.json)
  --silent-titles : chapter titles are shown, not read aloud

What is recognised (everything that is NOT spoken is listed in the report, so nothing disappears silently):
  chapters : Heading styles, or a short paragraph starting «فصل …»            title: the Title style
  scenes   : a paragraph starting «صحنه/سکانس/پلان + number»                  -> note of the next line
  notes    : anything in [ ] ; ( ) or a paragraph starting with a keyword of NOTE_WORDS (and «:» for a paragraph)  -> note
  pauses   : [مکث] (مکث ۲ ثانیه) (مکث کوتاه / بلند) or //                     -> "gap" of the line before
Tables, text boxes, footnotes and comments are NOT imported (tables and text boxes are copied into the report).
Captions ("caps"), sources ("src", "claims") are written afterwards. Only the standard library is needed.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
import argparse, json, re, shutil, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
NOTE_WORDS = r'(?:تصویر|روی صفحه|نمایش|کارت|صدا|موسیقی|کات|تدوین|یادداشت|توضیح صحنه|صحنه|زیرنویس)'
SKIP = {W + 'del', W + 'moveFrom', '{http://schemas.openxmlformats.org/markup-compatibility/2006}Fallback'}
FA = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')
TOKEN = re.compile(r'\[([^\[\]]*)\]|\(\s*((?:مکث|' + NOTE_WORDS + r')(?![\w\u200c])[^()]*)\)|(?<![:/])(//)(?!/)')
SCENE = re.compile(r'^(?:صحنه|سکانس|پلان|[Ss]cene)\s*[\d۰-۹٠-٩]+')
NOTE_PARA = re.compile(r'^' + NOTE_WORDS + r'\s*[:：]')

def text_of(el, boxes):
    """visible text of a paragraph: tracked deletions and hidden text are left out; text boxes go to `boxes`"""
    out = []
    def walk(e):
        if e.tag in SKIP: return
        if e.tag == W + 'txbxContent': boxes.append(' '.join(text_of(p, boxes) for p in e.iter(W + 'p')).strip()); return
        if e.tag == W + 'r' and e.find(f'{W}rPr/{W}vanish') is not None: return
        if e.tag == W + 't': out.append(e.text or '')
        elif e.tag in (W + 'br', W + 'cr'): out.append('\n')
        elif e.tag == W + 'tab' and e.get(W + 'val') is None: out.append(' ')
        elif e.tag == W + 'noBreakHyphen': out.append('-')
        for c in e: walk(c)
    walk(el); return ''.join(out)

def read(path):
    with zipfile.ZipFile(path) as z:
        body = ET.fromstring(z.read('word/document.xml')).find(W + 'body'); names = {}; extra = [n for n in ('word/footnotes.xml', 'word/comments.xml') if n in z.namelist()]
        if 'word/styles.xml' in z.namelist():
            for s in ET.fromstring(z.read('word/styles.xml')).iter(W + 'style'):
                n = s.find(W + 'name'); names[s.get(W + 'styleId')] = (n.get(W + 'val') if n is not None else '').lower()
        counts = {n.split('/')[1].split('.')[0]: sum(1 for e in ET.fromstring(z.read(n)) if e.get(W + 'type') is None) for n in extra}
    paras, tables, boxes = [], [], []
    def walk(el):
        for c in el:
            if c.tag == W + 'p':
                st = c.find(f'{W}pPr/{W}pStyle'); name = names.get(st.get(W + 'val'), st.get(W + 'val').lower()) if st is not None else ''
                paras.append((name, text_of(c, boxes)))
            elif c.tag == W + 'tbl': tables.append([' | '.join(' '.join(text_of(p, boxes) for p in cell.iter(W + 'p')).strip() for cell in row.findall(W + 'tc')) for row in c.iter(W + 'tr')])
            elif c.tag not in SKIP: walk(c)     # content controls, tracked insertions
    walk(body); return paras, tables, [b for b in boxes if b], counts

def pause_seconds(s):
    m = re.search(r'\d+(?:[.٫]\d+)?', s.translate(FA))
    if m: return float(m[0].replace('٫', '.'))
    return 0.6 if 'کوتاه' in s else 1.6 if re.search('بلند|طولانی', s) else 1.0

def split_long(text, limit=45):
    """a very long paragraph is cut at sentence ends into pieces of at most `limit` words (a single long sentence stays whole)"""
    out, cur = [], []
    for sent in re.split(r'(?<=[.!؟?])\s+', text):
        if cur and len(' '.join(cur + [sent]).split()) > limit: out.append(' '.join(cur)); cur = []
        cur.append(sent)
    return out + [' '.join(cur)]

def convert(paras, silent=False):
    lines, chapters, log, pending, title = [], [], [], [], ''
    def note(kind, s): log.append((kind, s)); pending.append(s)
    def gap(sec, raw):
        log.append(('مکث', f'{raw} → {sec} s' + ('' if lines else ' (پیش از اولین خط: نادیده گرفته شد)')))
        if lines: lines[-1]['gap'] = max(sec, lines[-1].get('gap', 0))
    def add(text, **kw):
        ln = {'id': f'l{len(lines) + 1:03d}', 'text': text, **kw}
        if pending: ln['note'] = ' | '.join(pending); pending.clear()
        lines.append(ln)
    for style, raw in paras:
        whole = raw.strip()
        if not whole: continue
        if style == 'title': title = whole; log.append(('عنوان', whole)); continue
        heading = style.startswith('heading') or (re.match(r'^فصل\s', whole) and len(whole) <= 60 and '\n' not in whole)
        for part in whole.split('\n'):
            part = part.strip()
            if not part: continue
            if SCENE.match(part): note('صحنه', part); continue
            if NOTE_PARA.match(part): note('یادداشت', part); continue
            pos, buf = 0, ''
            def flush():
                nonlocal buf
                s = re.sub(r'\s+([.،؛:!؟?])', r'\1', ' '.join(buf.split())); buf = ''
                if not re.search(r'\w', s):
                    if s and lines: lines[-1]['text'] += s
                    return
                if heading:
                    chapters.append({'title': s.rstrip('.'), 'line': len(lines)}); add(s if s[-1] in '.؟!' else s + '.', nocap=True, gap=1.4, **({'silent': True} if silent else {}))
                else:
                    for piece in split_long(s): add(piece, caps='')
            for m in TOKEN.finditer(part):
                buf += part[pos:m.start()]; pos = m.end(); inner = (m[1] or m[2] or '').strip()
                if m[3] or inner.startswith('مکث'):
                    flush(); gap(pause_seconds(inner) if inner else 0.6, m[0])
                else: note('یادداشت', inner)
            buf += part[pos:]; flush()
    if pending and lines: lines[-1]['note'] = ' | '.join(filter(None, [lines[-1].get('note'), *pending]))
    if chapters and chapters[0]['line'] > 0: chapters.insert(0, {'title': 'مقدمه', 'line': 0})   # YouTube's first chapter starts at 0:00
    return title, lines, chapters, log

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('docx'); ap.add_argument('project'); ap.add_argument('--apply', action='store_true'); ap.add_argument('--silent-titles', action='store_true'); a = ap.parse_args()
    P = Path(a.project); sj = P / 'script.json'
    if not sj.exists(): raise SystemExit('not a video project (no script.json): make one first with  new <name> --style <id>')
    try: paras, tables, boxes, counts = read(a.docx)
    except (zipfile.BadZipFile, KeyError, FileNotFoundError) as e: raise SystemExit(f'cannot read {a.docx} as a Word .docx file ({type(e).__name__}); an old .doc must be saved as .docx first')
    title, lines, chapters, log = convert(paras, a.silent_titles)
    if not lines: raise SystemExit('no spoken text found (is the whole draft inside a table?)')
    old = json.loads(sj.read_text(encoding='utf-8-sig')); was_demo = bool(old.get('demo'))
    new = {k: v for k, v in old.items() if k != 'demo'}; new.update(lang='fa', title=title or Path(a.docx).stem, chapters=chapters, lines=lines, sources=[])
    words = sum(len(l['text'].split()) for l in lines if not l.get('silent'))
    rep = ['# گزارش ورود فایل Word', '', f'- خط: {len(lines)} · فصل: {len(chapters)} · کلمه‌ی گفتاری: {words}', '']
    if tables: rep += [f'## هشدار: {len(tables)} جدول وارد نشد'] + [f'- {r}' for t in tables for r in t] + ['']
    if boxes: rep += ['## هشدار: کادرهای متنی وارد نشدند'] + [f'- {b}' for b in dict.fromkeys(boxes)] + ['']
    for k, fa in (('footnotes', 'پانویس'), ('comments', 'نظر')):
        if counts.get(k): rep += [f'- هشدار: {counts[k]} {fa} وارد نشد']
    rep += ['', '## چیزهایی که جزو گفتار حساب نشدند (بررسی کن)'] + ([f'- {k}: {s}' for k, s in log] or ['- هیچ']) + ['', '## متن گفتاری'] + [f"{l['id']}  {l['text']}" for l in lines]
    (P / 'data').mkdir(exist_ok=True); (P / 'data' / 'import_report.md').write_text('\n'.join(rep) + '\n', encoding='utf-8')
    out = sj if a.apply else P / 'data' / 'script.imported.json'
    if a.apply:
        keep = P / 'script.before-import.json'
        if not keep.exists(): shutil.copy2(sj, keep)
    out.write_text(json.dumps(new, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'{len(lines)} lines, {len(chapters)} chapters, {words} spoken words, {len(log)} non-spoken items' + (f', {len(tables)} TABLE(S) NOT IMPORTED' if tables else ''))
    print(f'{out}\n{P / "data" / "import_report.md"}  <- read this first')
    if not a.apply: print('preview only: run again with --apply to replace script.json')
    elif not was_demo: print('NOTE: script.json was not the demo: line numbers in src/shots.js no longer match; check the shots')

if __name__ == '__main__': main()
