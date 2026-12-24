"""Python unit tests: the sources gate (against a local web server, so no internet is needed), silent titles, line ids, recording sheet.   python tests/units.py"""
import importlib.util, io, json, sys, tempfile, threading, unittest, contextlib, subprocess, http.server
from pathlib import Path
SK = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(SK / 'scripts'))
def load(name):
    spec = importlib.util.spec_from_file_location(name, SK / 'scripts' / f'{name}.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
S = load('sources')
PAGES = {
 '/pmc': '<html><body>' + '<p>Filler. </p>' * 80 + '<p>Across 206 studies, people judged lies and truths at an accuracy of 54% overall<sup><a href="#r12">12</a></sup>, and training changed little [13].</p>' + '<p>More. </p>' * 40 + '</body></html>',
 '/near': '<html><body>' + '<p>padding words here. </p>' * 120 + '<p>Across 206 studies people judged lies and truths at an accuracy of 54% overall and training changed very little.</p>' + '<p>pad. </p>' * 60 + '</body></html>',
 '/inline': '<html><body>' + '<p>padding words here. </p>' * 120 + '<p>The mean accuracy was <i>54</i>% (<b>95% CI</b> 53 to 55) across <span>De</span>Paulo studies done in the lab.</p>' + '<p>pad. </p>' * 60 + '</body></html>',
 '/browseronly': '<html><body>' + '<p>padding words here. </p>' * 120 + '<p>The overall accuracy of lie detection was 54% in the meta-analysis.</p>' + '<p>pad. </p>' * 60 + '</body></html>',
}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/browseronly' and 'Sec-Fetch-Mode' not in self.headers: self.send_response(403); self.end_headers(); return   # refuses plain programs, serves real browsers
        body = PAGES.get(path)
        if body is None: self.send_response(404); self.end_headers(); return
        self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.end_headers(); self.wfile.write(body.encode('utf-8'))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{srv.server_address[1]}'
def src(i, url, quote, fig='54%', **kw): return {'id': f's{i}', 'figure': fig, 'claim': 'c', 'what_fa': 'فراتحلیل', 'say': ['باند', 'تیم پژوهشی'], 'show': 'x', 'who': 'w', 'year': 2006, 'url': url, 'quote': quote, 'manual': False, 'manual_note': '', **kw}
def project(sources, lines=None):
    d = Path(tempfile.mkdtemp(prefix='wide-unit-')); (d / 'sources.json').write_text(json.dumps({'sources': sources}, ensure_ascii=False), encoding='utf-8')
    (d / 'script.json').write_text(json.dumps({'lines': lines or [{'text': 'x'}]}, ensure_ascii=False), encoding='utf-8'); return d
def run(f, *a):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        r = f(*a)
    return r, out.getvalue()

class Sources(unittest.TestCase):
    def test_reference_numbers_inside_the_sentence(self):
        d = project([src(1, B + '/pmc', 'people judged lies and truths at an accuracy of 54% overall, and training changed little')]); S.verify(d, S.load(d)); a = json.loads((d / 'sources.json').read_text(encoding='utf-8'))['sources'][0]['auto']
        self.assertTrue(a['ok'], a['note'])
    def test_inline_tags_add_no_space(self):
        d = project([src(1, B + '/inline', 'The mean accuracy was 54% (95% CI 53 to 55) across DePaulo studies done in the lab')]); S.verify(d, S.load(d)); self.assertTrue(json.loads((d / 'sources.json').read_text(encoding='utf-8'))['sources'][0]['auto']['ok'])
    def test_near_miss_names_the_words(self):
        d = project([src(1, B + '/near', 'Across 206 studies people judged lies and truths at an accuracy of 54% overall and training changed substantially')]); S.verify(d, S.load(d)); a = json.loads((d / 'sources.json').read_text(encoding='utf-8'))['sources'][0]['auto']
        self.assertFalse(a['ok']); self.assertIn('substantially', a['note'])
    def test_alt_urls_and_retry(self):
        d = project([src(1, B + '/missing', 'The overall accuracy of lie detection was 54% in the meta-analysis', alt_urls=[B + '/near', B + '/inline'])]); S.verify(d, S.load(d)); a = json.loads((d / 'sources.json').read_text(encoding='utf-8'))['sources'][0]['auto']
        self.assertFalse(a['ok']); self.assertIn('failed twice', a['note'])
    @unittest.skipUnless(S.chrome_path(), 'Chrome not found')
    def test_chrome_fallback_for_refused_pages(self):
        d = project([src(1, B + '/browseronly', 'The overall accuracy of lie detection was 54% in the meta-analysis')]); S.verify(d, S.load(d)); a = json.loads((d / 'sources.json').read_text(encoding='utf-8'))['sources'][0]['auto']
        self.assertTrue(a['ok'], a['note']); self.assertIn('headless Chrome', a['note'])
    def test_check_says_when_verify_results_are_missing(self):
        lines = [{'text': f'طبق باند، عدد {40 + i} درصد بود.', 'src': [f's{i}']} for i in range(1, 4)]
        d = project([src(i, 'https://example.org', f'result {40 + i} percent', fig=str(40 + i)) for i in range(1, 4)], lines); r, out = run(S.check, d)
        self.assertEqual(r, 1); self.assertIn('verify results are missing for 3 of 3', out.replace('ERROR ', ''))
    def test_say_may_be_a_list(self):
        lines = [{'text': 'تیم پژوهشی می‌گوید عدد ۵۴ درصد است.', 'src': ['s1']}]; d = project([src(1, 'https://example.org', 'result 54 percent', say=['باند', 'تیم پژوهشی'], auto={'ok': True, 'date': __import__('datetime').date.today().isoformat(), 'note': 'x'})], lines)
        r, out = run(S.check, d); self.assertNotIn('is not named aloud', out)
    def test_handoff_and_confirm(self):
        d = project([src(1, B + '/near', 'Across 206 studies people judged lies and truths at an accuracy of 54% overall and training changed substantially', figure='54%') if False else src(1, B + '/near', 'Across 206 studies people judged lies and truths at an accuracy of 54% overall and training changed substantially')]); S.verify(d, S.load(d))
        n, out = run(S.handoff, d); self.assertGreaterEqual(n, 1); S.confirm(d, 's1', 'checked by hand'); n2, _ = run(S.handoff, d); self.assertEqual(n2, 0)

class Tools(unittest.TestCase):
    def sh(self, *a): return subprocess.run([sys.executable, *map(str, a)], capture_output=True, text=True, encoding='utf-8')
    def test_silent_titles(self):
        d = Path(tempfile.mkdtemp()); L = [{'text': 'سلام به همه'}, {'text': 'فصل دوم: شواهد'}, {'text': 'جمله‌ی عادی که بلند است و باید خوانده شود'}, {'text': 'نتیجه‌گیری فصل دوم'}, {'text': 'نتیجه‌گیری فصل اول، که یک جمله‌ی خیلی بلند است و باید خوانده شود تا آخر'}]
        (d / 'script.json').write_text(json.dumps({'chapters': [{'line': 0}, {'line': 1}], 'lines': L}, ensure_ascii=False), encoding='utf-8'); self.sh(SK / 'scripts' / 'silent_titles.py', d)
        got = [bool(x.get('silent')) for x in json.loads((d / 'script.json').read_text(encoding='utf-8'))['lines']]; self.assertEqual(got, [False, True, False, True, False])
    def test_line_ids(self):
        d = Path(tempfile.mkdtemp()); (d / 'script.json').write_text(json.dumps({'lines': [{'text': 'a'}, {'text': 'b', 'id': 'l009'}, {'text': 'c'}]}), encoding='utf-8'); self.sh(SK / 'scripts' / 'line_ids.py', d)
        self.assertEqual([x['id'] for x in json.loads((d / 'script.json').read_text(encoding='utf-8'))['lines']], ['l010', 'l009', 'l011'])
    def test_recording_sheet(self):
        d = Path(tempfile.mkdtemp()); L = [{'text': 'یک دو سه چهار', 'gap': 1.4}, {'text': 'عنوان فصل', 'silent': True}, {'text': 'پنج شش'}]
        (d / 'script.json').write_text(json.dumps({'title': 'آزمون', 'chapters': [{'title': 'الف', 'line': 0}], 'lines': L}, ensure_ascii=False), encoding='utf-8'); r = self.sh(SK / 'scripts' / 'recording_sheet.py', d); self.assertEqual(r.returncode, 0, r.stderr)
        t = (d / 'renders' / 'recording' / 'recording-script.md').read_text(encoding='utf-8'); self.assertIn('۱.۴ ثانیه مکث', t); self.assertIn('نخوانید', t)
class OneRun(unittest.TestCase):
    def test_one_download_per_link_and_hand_confirmed_is_not_fail(self):
        seen = []; old = S.fetch_fresh
        def fake(url):
            seen.append(url)
            if url == 'bot': return 'check', 'text/html', {'via': 'http', 'chars': 5, 'views': ['check']}
            page = 'at an accuracy of 54% overall in 2006 ' + 'pad ' * 900
            return page, 'text/html', {'via': 'http', 'chars': len(page), 'views': [page]}
        S.fetch_fresh = fake
        try:
            d = project([src(1, 'good', 'at an accuracy of 54% overall'), src(2, 'good', 'at an accuracy of 54% overall'), src(3, 'bot', 'at an accuracy of 54% overall', manual=True, manual_note='seen')])
            n, out = run(S.verify, d, S.load(d))
        finally: S.fetch_fresh = old
        self.assertEqual((n, seen.count('good')), (3, 1), out); self.assertIn('HAND  s3', out); self.assertNotIn('FAIL', out); self.assertNotIn('year', out)

class Claims(unittest.TestCase):
    def make(self, text, claims_on_line=('s1:who',), **kw):
        c = [{'id': 'who', 'kind': 'who', 'say': ['گروه باند'], 'quote': 'training changed little'},
             {'id': 'den', 'kind': 'denominator', 'say': ['۲۰۶ پژوهش'], 'quote': 'Across 206 studies'}]
        d = project([src(1, B + '/pmc', 'at an accuracy of 54% overall', claims=c, **kw)], [{'text': 'فراتحلیل'}, {'text': text, 'src': ['s1'], 'claims': list(claims_on_line)}])
        run(S.verify, d, S.load(d)); return d
    def test_good_line_passes(self):
        r, out = run(S.check, self.make('گروه باند در ۲۰۶ پژوهش دید دقت ۵۴ درصد است.')); self.assertEqual(r, 0, out)
    def test_missing_denominator_and_wrong_who_fail(self):
        r, out = run(S.check, self.make('باند دید دقت ۵۴ درصد است.')); self.assertEqual(r, 1); self.assertIn('claim s1:who', out); self.assertIn('without its denominator', out)
    def test_edited_quote_needs_verify_again_and_can_be_confirmed(self):
        d = self.make('گروه باند در ۲۰۶ پژوهش دید دقت ۵۴ درصد است.'); data = S.load(d); data['sources'][0]['claims'][0]['quote'] = 'police officers were tested'
        (d / 'sources.json').write_text(json.dumps(data), encoding='utf-8'); r, out = run(S.check, d); self.assertEqual(r, 1); self.assertIn('claim not verified', out)
        self.assertEqual(run(S.handoff, d)[0], 1); run(S.confirm, d, 's1:who', 'seen'); r, out = run(S.check, d); self.assertEqual(r, 0, out)
    def test_source_without_claims_warns_or_fails(self):
        for need, want in ((False, 0), (True, 1)):
            d = project([src(1, B + '/pmc', 'at an accuracy of 54% overall')], [{'text': 'فراتحلیل باند: ۵۴ درصد', 'src': ['s1']}]); run(S.verify, d, S.load(d))
            data = S.load(d); data['requireClaims'] = need; (d / 'sources.json').write_text(json.dumps(data), encoding='utf-8'); r, out = run(S.check, d); self.assertEqual(r, want, out)

class Docx(unittest.TestCase):
    def test_import_splits_directions_from_speech(self):
        import zipfile
        W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
        def p(t, style=None): return '<w:p>' + (f'<w:pPr><w:pStyle w:val="{style}"/></w:pPr>' if style else '') + f'<w:r><w:t xml:space="preserve">{t}</w:t></w:r></w:p>'
        body = (p('عنوان ویدیو', 'Title') + p('فصل اول: سؤال', 'Heading1') + p('صحنه ۲') + p('سلام [نمودار بیاید] دوست من. (مکث ۲ ثانیه) ادامه‌ی حرف (کارتی که دیدی) همین است //')
                + p('تصویر: نمای شهر') + '<w:p><w:del><w:r><w:delText>حذف</w:delText></w:r></w:del></w:p>' + '<w:tbl><w:tr><w:tc>' + p('خانه') + '</w:tc></w:tr></w:tbl>')
        d = project([]); f = d / 'draft.docx'
        with zipfile.ZipFile(f, 'w') as z: z.writestr('word/document.xml', f'<w:document xmlns:w="{W}"><w:body>{body}</w:body></w:document>')
        r = subprocess.run([sys.executable, str(SK / 'scripts' / 'import_docx.py'), str(f), str(d), '--apply'], capture_output=True, text=True, encoding='utf-8'); self.assertEqual(r.returncode, 0, r.stderr)
        s = json.loads((d / 'script.json').read_text(encoding='utf-8')); lines = s['lines']
        self.assertEqual([l['text'] for l in lines], ['فصل اول: سؤال.', 'سلام دوست من.', 'ادامه‌ی حرف (کارتی که دیدی) همین است'])
        self.assertEqual((lines[1]['gap'], lines[2]['gap'], s['title'], s['chapters'][0]['line']), (2.0, 0.6, 'عنوان ویدیو', 0))
        self.assertIn('نمودار بیاید', lines[1]['note']); self.assertIn('خانه', (d / 'data' / 'import_report.md').read_text(encoding='utf-8')); self.assertTrue((d / 'script.before-import.json').exists())

if __name__ == '__main__':
    unittest.main(verbosity=1)
