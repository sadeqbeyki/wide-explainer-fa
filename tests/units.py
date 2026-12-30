"""Python unit tests: the sources gate (against a local web server, so no internet is needed), silent titles, line ids, recording sheet.   python tests/units.py"""
import os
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
class Voice(unittest.TestCase):
    """The voice path, with tones instead of speech and a ready recognition cache (no Whisper model is needed)."""
    LINES = ['همکاری برای همه سود دارد', 'فصل سوم', 'اعتماد آرام ساخته می‌شود']; HEARD = [LINES[0], LINES[2]]
    def make(self, amp=0.3, **extra):
        import numpy as np, fa_text, fa_align   # imported here, before any output is captured
        from scipy.io import wavfile
        self.fa = fa_align; d = Path(tempfile.mkdtemp(prefix='wide-voice-')); (d / 'data').mkdir(); sr = 24000
        tone = lambda sec: amp * np.sin(2 * np.pi * 200 * np.arange(int(sec * sr)) / sr); gap = np.zeros(int(0.6 * sr))
        wavfile.write(d / 'rec.wav', sr, np.concatenate([gap, tone(2.0), gap, tone(2.2), gap]).astype(np.float32))
        (d / 'script.json').write_text(json.dumps({'lines': [{'text': t} for t in self.LINES], 'chapters': [{'line': 0}, {'line': 1}], **extra}, ensure_ascii=False), encoding='utf-8')
        segs, _ = fa_align.speech_segments(d / 'rec.wav')
        (d / 'data' / 'asr_cache.json').write_text(json.dumps({f'{s:.2f}-{e:.2f}': h for (s, e), h in zip(segs, self.HEARD)}, ensure_ascii=False), encoding='utf-8')
        return d
    def go(self, d): return run(self.fa.run, d, str(d / 'rec.wav'))[1]
    def lines(self, d): return json.loads((d / 'data' / 'lines.json').read_text(encoding='utf-8'))
    def test_hot_recording_is_not_clipped(self):
        import numpy as np
        from scipy.io import wavfile
        d = self.make(amp=3.3); self.go(d); w = wavfile.read(d / 'data' / 'narration.wav')[1].astype(int)
        self.assertEqual(int((np.abs(w) >= 32767).sum()), 0); self.assertGreater(np.abs(w).max(), 25000)
    def test_unread_title_is_reported(self):
        d = self.make(); out = self.go(d); self.assertIn('probably NOT read', out); self.assertIn('--lines 1', out)
    def test_outro(self):
        for extra, want in (({}, 0.9), ({'outro': 4.9}, 4.9)):
            d = self.make(**extra); self.go(d); L = self.lines(d); self.assertAlmostEqual(L['duration'] - L['lines'][-1]['end'], want + 0.6, delta=0.05)
    def test_ending_card_never_covers_speech(self):
        d = self.make(outro=3.2, ending={'fa': 'آ', 'en': 'a'}); self.go(d); L = self.lines(d); self.assertAlmostEqual(L['duration'] - L['lines'][-1]['end'], 11 + 0.6, delta=0.05)
    def test_soundtrack_copy_is_full_band_and_mix_is_at_youtube_loudness(self):
        import numpy as np
        from scipy.io import wavfile
        d = self.make(amp=3.3); self.go(d); self.assertEqual(wavfile.read(d / 'data' / 'narration.wav')[0], 48000)
        (d / 'data' / 'cues.json').write_text(json.dumps({'duration': self.lines(d)['duration'], 'cues': []}), encoding='utf-8')
        r = subprocess.run([sys.executable, str(SK / 'engine' / 'tools' / 'mix.py'), str(d)], capture_output=True, text=True, encoding='utf-8'); self.assertEqual(r.returncode, 0, r.stderr)
        e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(d / 'data' / 'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        self.assertAlmostEqual(float(e.rsplit('I:', 1)[1].split('LUFS')[0]), -14, delta=1.0)
    def test_breaths_are_lowered_and_words_are_not(self):
        import numpy as np
        from scipy.io import wavfile
        d = Path(tempfile.mkdtemp()); (d / 'data').mkdir(); sr = 48000; rng = np.random.default_rng(1)
        t = np.arange(sr) / sr; word = 0.3 * np.sin(2 * np.pi * 150 * t); breath = 0.006 * rng.standard_normal(sr // 2); quiet = np.zeros(sr // 4)
        x = np.concatenate([word, quiet, breath, quiet, word])
        wavfile.write(d / 'data' / 'narration.wav', sr, x.astype(np.float32))
        (d / 'data' / 'cues.json').write_text(json.dumps({'duration': len(x) / sr, 'cues': []}), encoding='utf-8')
        def mixed(**extra):
            (d / 'script.json').write_text(json.dumps({'music': 'none', **extra}), encoding='utf-8')
            r = subprocess.run([sys.executable, str(SK / 'engine' / 'tools' / 'mix.py'), str(d)], capture_output=True, text=True, encoding='utf-8'); self.assertEqual(r.returncode, 0, r.stderr)
            y = wavfile.read(d / 'data' / 'mix.wav')[1].astype(float)[:, 0]
            rms = lambda a, b: np.sqrt(np.mean(y[int(a * sr):int(b * sr)] ** 2))
            return 20 * np.log10(rms(1.35, 1.65) / rms(0.2, 0.8)), rms(2.1, 2.9) / rms(0.2, 0.8)
        off, soft = mixed(breaths=0), mixed()
        self.assertAlmostEqual(off[0] - soft[0], 20, delta=1.5); self.assertAlmostEqual(soft[1], off[1], delta=0.02)
    def test_replaced_recording_drops_the_cache(self):
        d = self.make(); self.go(d); (d / 'data' / 'segment_text.json').write_text('["a", "b"]', encoding='utf-8')
        other = (d / 'rec.wav').read_bytes() + b'\0\0\0\0'; (d / 'rec.wav').write_bytes(other)
        out = run(self.fa.new_recording, d, str(d / 'rec.wav'))[1]
        self.assertIn('recording changed', out); self.assertFalse((d / 'data' / 'asr_cache.json').exists()); self.assertTrue((d / 'data' / 'segment_text.old.json').exists())
    def test_same_recording_keeps_the_cache(self):
        d = self.make(); self.go(d); self.assertNotIn('recording changed', self.go(d)); self.assertTrue((d / 'data' / 'asr_cache.json').exists())
    def test_threads_leave_a_core_free(self):
        import os, fa_align; old = os.environ.pop('WIDE_THREADS', None)
        try:
            self.assertEqual(fa_align._threads(), max(1, os.cpu_count() - 1)); os.environ['WIDE_THREADS'] = '2'; self.assertEqual(fa_align._threads(), 2)
        finally:
            os.environ.pop('WIDE_THREADS', None)
            if old: os.environ['WIDE_THREADS'] = old
    def test_audio_check(self):
        d = self.make(amp=3.3); r = subprocess.run([sys.executable, str(SK / 'scripts' / 'audio_check.py'), str(d / 'rec.wav'), '--project', str(d)], capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(r.returncode, 0, r.stderr); self.assertIn('above full scale', r.stdout); self.assertIn('words per second', r.stdout)

class Cleanup(unittest.TestCase):
    def wav(self, noise):
        import numpy as np
        from scipy.io import wavfile
        d = Path(tempfile.mkdtemp()); sr = 48000; rng = np.random.default_rng(2); word = 0.3 * np.sin(2 * np.pi * 180 * np.arange(sr) / sr)
        x = np.concatenate([np.zeros(sr), word, np.zeros(sr), word]); x += noise * rng.standard_normal(len(x))
        wavfile.write(d / 'rec.wav', sr, x.astype(np.float32)); return d
    def test_only_noisy_recordings_are_cleaned(self):
        import voice_cleanup as vc
        clean, noisy = self.wav(0.00001), self.wav(0.01)
        self.assertGreater(vc.pause_depth(clean / 'rec.wav'), vc.CLEAN_DB); self.assertLess(vc.pause_depth(noisy / 'rec.wav'), vc.CLEAN_DB)
        self.assertEqual(run(vc.prepare, clean / 'rec.wav', clean)[0], str(clean / 'rec.wav'))
    @unittest.skipIf(os.name == 'nt', 'the stand-in binary is a script')
    def test_noisy_recording_goes_through_the_tool(self):
        import voice_cleanup as vc
        d = self.wav(0.01); fake = d / 'deep-filter'
        fake.write_text(f'#!{sys.executable}\nimport sys,shutil,os\nos.makedirs(sys.argv[3]); shutil.copy(sys.argv[4], sys.argv[3])\n'); fake.chmod(0o755)
        old = os.environ.get('DEEP_FILTER'); os.environ['DEEP_FILTER'] = str(fake)
        try: out = run(vc.prepare, d / 'rec.wav', d)[0]
        finally: os.environ.pop('DEEP_FILTER') if old is None else os.environ.update(DEEP_FILTER=old)
        self.assertTrue(out.endswith('narration_denoised.wav')); self.assertTrue(Path(out).exists())
class Extras(unittest.TestCase):
    def test_persian_from_a_file_and_run_job(self):
        import shutil
        d = Path(tempfile.mkdtemp()); k = d / 'skill'; shutil.copytree(SK, k); (d / 'r.txt').write_text('قاعده‌ی آزمایشی', encoding='utf-8-sig')
        W = lambda *a: subprocess.run(['node', str(k / 'scripts' / 'wide.mjs'), *a], capture_output=True, text=True, encoding='utf-8', cwd=d)
        self.assertEqual(W('prefer', '--from', 'r.txt').returncode, 0); self.assertIn('- قاعده‌ی آزمایشی  (', (k / 'channel' / 'rules' / 'preferences.md').read_text(encoding='utf-8'))
        r = W('issue', 'add', '--from', 'r.txt', '--status', 'open'); self.assertEqual(r.returncode, 0, r.stderr); self.assertIn('| قاعده‌ی آزمایشی |', (k / 'references' / 'known-issues.md').read_text(encoding='utf-8'))
        r = W('new', 'v', '--style', 'toolemi-wide', '--dir', str(d / 'out')); self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn(b'call wide.cmd %*', (d / 'out' / 'v' / 'run-job.cmd').read_bytes())
    def test_description_size_is_printed_apart(self):
        d = project([src(1, 'https://example.org', 'q')], [{'text': 'x', 'src': ['s1']}])
        r = subprocess.run([sys.executable, str(SK / 'scripts' / 'sources.py'), 'describe', str(d), '--compact'], capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(r.returncode, 0, r.stderr); self.assertIn('5000', r.stderr); self.assertNotIn('5000', r.stdout); self.assertIn('https://example.org', r.stdout)
    def test_variety_limit_grows_with_long_videos(self):
        for n, uses, warns in ((20, 3, True), (96, 8, False), (96, 9, True)):
            d = Path(tempfile.mkdtemp()); (d / 'src').mkdir(); (d / 'tools').mkdir(); (d / 'script.json').write_text('{"seed":1}')
            (d / 'tools' / 'variety_lint.mjs').write_text((SK / 'engine' / 'tools' / 'variety_lint.mjs').read_text(encoding='utf-8'), encoding='utf-8')
            step = n // uses; (d / 'src' / 'shots.js').write_text('\n'.join(f"mk('S{i:02d}', () => {{ {'ic.lock(1)' if i % step == 0 and i // step < uses else ''} }});" for i in range(n)), encoding='utf-8')
            r = subprocess.run(['node', str(d / 'tools' / 'variety_lint.mjs')], capture_output=True, text=True, encoding='utf-8'); self.assertEqual('"icon:lock" is used' in r.stdout, warns, (n, uses, r.stdout[-300:]))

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
