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
if __name__ == '__main__':
    unittest.main(verbosity=1)
