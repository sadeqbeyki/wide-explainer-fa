"""Word timing for NON-ENGLISH narration (Persian first) - used by words.py when script.json has "lang": "fa".

Why not plain Whisper word timestamps?  Small Whisper models make many spelling mistakes in Persian, so word-for-word
matching against the script fails. This module uses what is reliable instead:
  1. cut the recording into speech segments at the pauses (ffmpeg silencedetect, also catches very short, weak words);
  2. transcribe EACH segment (multilingual Whisper turbo through sherpa-onnx, model from GitHub; or faster-whisper);
  3. align the script's words to the heard words with fuzzy matching (Needleman-Wunsch on a consonant skeleton);
  4. script words nobody said (a dropped phrase) are FLAGGED and left out; words the ASR mangled are placed by time budget;
  5. words inside a segment share its time by length.
Output: data/words.json, data/lines.json, data/spoken_diff.txt (what was said per segment + what is missing).

SILENT TITLE LINES: a line with "silent": true (e.g. a chapter title that is only written on the screen, never spoken) is left out of
the alignment. Its card needs time on screen, so where the recording has less than "hold" seconds of pause between the line before and the
line after it (default 2.4 s, per line: "hold": 3.0), the tool adds silence there. The original recording is kept as data/narration_raw.wav
(all analysis is done on it, so re-running is safe); data/narration.wav is the recording WITH the pauses. lines.json gives the silent line
the window of the pause, so L(i) / cut(i) work as for any other line.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
import hashlib, json, re, shutil, subprocess, sys, tarfile, urllib.request, wave
from difflib import SequenceMatcher
from pathlib import Path

import os
_LEGACY = Path.home() / '.toolemi'   # kept so an existing install (venv + Whisper model) keeps working
HOME = Path(os.environ.get('WIDE_EXPLAINER_HOME') or os.environ.get('TOOLEMI_HOME') or (_LEGACY if _LEGACY.exists() else Path.home() / '.wide-explainer'))
MODEL_URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2'   # multilingual, ~560 MB


# ---------- Persian-aware text helpers ----------
def fa_norm(w):
    w = str(w).lower()
    w = re.sub('[\u064b-\u065f\u0670\u0640\u200c\u200d\u200f\u200e]', '', w)        # diacritics, tatweel, ZWNJ, direction marks
    for a, b in (('ي', 'ی'), ('ك', 'ک'), ('ة', 'ه'), ('أ', 'ا'), ('إ', 'ا'), ('آ', 'ا'), ('ۀ', 'ه')): w = w.replace(a, b)
    w = w.translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'))
    return re.sub(r"[^\w']+", '', w)

_SK = str.maketrans({'ث': 'س', 'ص': 'س', 'ذ': 'ز', 'ض': 'ز', 'ظ': 'ز', 'ط': 'ت', 'ح': 'ه', 'غ': 'ق', 'ئ': '', 'ء': '', 'ؤ': ''})
def skeleton(w):            # consonant skeleton: tolerant to vowel letters (ا و ی) and look-alike consonants
    n = fa_norm(w).translate(_SK)
    return re.sub('[اوی]', '', n) or n

_ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده']
_TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود']
_HUND = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد']
def num_fa(n):
    """integer -> Persian words (used only to estimate how long a spoken number is: 24,483 is a long phrase, 4 is one word)"""
    if n == 0: return 'صفر'
    out = []
    if n >= 1000: out.append((num_fa(n // 1000) if n // 1000 > 1 else '') + ' هزار'); n %= 1000
    if n >= 100: out.append(_HUND[n // 100]); n %= 100
    if n >= 20: out.append(_TENS[n // 10] + (' و ' + _ONES[n % 10] if n % 10 else '')); n = 0
    elif n: out.append(_ONES[n])
    return ' و '.join(x.strip() for x in out if x.strip())
def is_number(w): return bool(re.fullmatch(r'[0-9\u06f0-\u06f9,\u066c.]+%?', str(w).strip('،؛؟.!')))
def spoken_words(w):
    """a number token in the script is said as several words; return how many (for the alignment budget)"""
    try: return max(1, len(num_fa(int(re.sub(r'[^0-9]', '', fa_norm(w)) or 0)).split()))
    except Exception: return 1

def is_latin(w): return bool(re.search('[A-Za-z]', w)) and not re.search('[\u0600-\u06ff]', w)
def weight(w):
    if is_number(w):
        try: return float(len(re.sub('[^\u0600-\u06ff]', '', num_fa(int(re.sub(r'[^0-9]', '', fa_norm(w)))))))
        except Exception: return 4.0
    return max(3.0, 0.8 * len(re.sub('[^A-Za-z]', '', w))) if is_latin(w) else max(1.0, len(re.sub('[^\u0600-\u06ff]', '', fa_norm(w))) * 1.0)
def sim(a, b):
    if is_number(a) or is_number(b): return 1.0 if fa_norm(a) == fa_norm(b) else 0.0     # digits are matched only to identical digits; spoken numbers are placed by time budget
    if is_latin(a) or is_latin(b): return 0.0
    x, y = skeleton(a), skeleton(b)
    if not x or not y: return 0.0
    return SequenceMatcher(None, x, y).ratio()


# ---------- 1. speech segments ----------
def speech_segments(wav, noise_db=-38, min_sil=0.18, min_speech=0.05):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)], capture_output=True, text=True).stdout)
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(wav), '-af', f'silencedetect=noise={noise_db}dB:d={min_sil}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    sil = [(float(a), float(b)) for a, b in re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', out)]
    segs, c = [], 0.0
    for a, b in sil:
        if a - c >= min_speech: segs.append([c, a])
        c = b
    if dur - c >= min_speech: segs.append([c, dur])
    merged = []                                  # a tiny fragment right next to a longer segment (gap < 0.25 s) belongs to it
    for s in segs:
        if merged and s[0] - merged[-1][1] < 0.25 and (s[1] - s[0] < 0.3 or merged[-1][1] - merged[-1][0] < 0.3) and (s[1] - s[0] >= 0.3 or merged[-1][1] - merged[-1][0] >= 0.3):
            merged[-1][1] = s[1]
        else: merged.append(list(s))
    return [(round(a, 3), round(b, 3)) for a, b in merged], dur


# ---------- 2. per-segment transcription ----------
def _threads():
    """Threads for speech recognition: all cores but one, so the computer stays usable. WIDE_THREADS=n overrides."""
    try: v = int(os.environ.get('WIDE_THREADS', '0'))
    except ValueError: v = 0
    return v if v > 0 else max(1, (os.cpu_count() or 2) - 1)

def _lower_priority():
    """Below-normal priority, so other programs stay responsive. Never fails the run."""
    try:
        if os.name == 'nt':
            import ctypes; k = ctypes.WinDLL('kernel32', use_last_error=True)
            k.GetCurrentProcess.restype = ctypes.c_void_p; k.SetPriorityClass.argtypes = (ctypes.c_void_p, ctypes.c_uint)   # explicit types: without them the call fails silently
            k.SetPriorityClass(k.GetCurrentProcess(), 0x4000)   # BELOW_NORMAL_PRIORITY_CLASS
        else: os.nice(10)
    except Exception: pass

def _sherpa_recognizer(lang):
    import sherpa_onnx
    d = HOME / 'whisper-turbo'
    if not (d / 'turbo-tokens.txt').exists():
        HOME.mkdir(parents=True, exist_ok=True); tgz = HOME / 'whisper-turbo.tar.bz2'
        print('downloading multilingual Whisper turbo (~560 MB, once) from GitHub ...', flush=True)
        urllib.request.urlretrieve(MODEL_URL, tgz)
        with tarfile.open(tgz) as t: t.extractall(HOME)
        for p in HOME.glob('sherpa-onnx-whisper-turbo'): p.rename(d)
        tgz.unlink(missing_ok=True)
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(d / 'turbo-encoder.int8.onnx'), decoder=str(d / 'turbo-decoder.int8.onnx'),
                                                     tokens=str(d / 'turbo-tokens.txt'), language=lang, task='transcribe', num_threads=_threads())

def transcribe_segments(wav, segs, lang='fa', engine='auto', cache=None):
    import numpy as np
    _lower_priority()
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); sr = 16000
    cached = json.loads(Path(cache).read_text(encoding='utf-8')) if cache and Path(cache).exists() else {}
    texts, rec = [], None
    for i, (s, e) in enumerate(segs):
        key = f'{s:.2f}-{e:.2f}'
        if key not in cached:        # the same segment can print one hundredth of a second differently on another computer: accept that
            near = next((k for k in cached if abs(float(k.split('-')[0]) - s) <= 0.015 and abs(float(k.split('-')[1]) - e) <= 0.015), None)
            if near: cached[key] = cached[near]
        if key in cached: texts.append(cached[key]); continue
        if e - s < 0.3: texts.append(''); continue                  # too short to transcribe: placed by the alignment instead
        a = x[int(max(0, s - 0.2) * sr): int((e + 0.25) * sr)]
        text = ''
        if engine in ('auto', 'sherpa'):
            try:
                rec = rec or _sherpa_recognizer(lang); st = rec.create_stream(); st.set_option('max_tokens_per_second', '16')
                st.accept_waveform(sr, a); rec.decode_stream(st); text = st.result.text
            except Exception as ex:
                if engine == 'sherpa': raise
                print('sherpa-onnx unavailable (' + type(ex).__name__ + '), trying faster-whisper', flush=True); engine = 'faster'
        if engine == 'faster':
            from faster_whisper import WhisperModel
            m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=_threads()); segs_, _ = m.transcribe(a, language=lang, vad_filter=False); text = ' '.join(s_.text for s_ in segs_)
        texts.append(text.strip()); cached[key] = texts[-1]
        if cache: Path(cache).write_text(json.dumps(cached, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f'  segment {i + 1}/{len(segs)} {s:.2f}-{e:.2f}: {texts[-1]}', flush=True)
    return texts


# ---------- 3. align script words to heard words ----------
def align_words(script, heard):
    """script: [str]; heard: [(word, seg_index)] -> list: seg index of the matched heard word per script word (or None)."""
    n, m = len(script), len(heard)
    S = [[sim(a, b[0]) for b in heard] for a in script]
    GAP = -0.45
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1): dp[i][0] = i * GAP
    for j in range(1, m + 1): dp[0][j] = j * GAP
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sc = S[i - 1][j - 1]; sc = 2.2 * sc - 1.1 if sc >= 0.5 else -1.0
            dp[i][j] = max(dp[i - 1][j - 1] + sc, dp[i - 1][j] + GAP, dp[i][j - 1] + GAP)
    i, j, res = n, m, [None] * n
    while i > 0 and j > 0:
        sc = S[i - 1][j - 1]; sc2 = 2.2 * sc - 1.1 if sc >= 0.5 else -1.0
        if abs(dp[i][j] - (dp[i - 1][j - 1] + sc2)) < 1e-9:
            if sc >= 0.5: res[i - 1] = heard[j - 1][1]
            i -= 1; j -= 1
        elif abs(dp[i][j] - (dp[i - 1][j] + GAP)) < 1e-9: i -= 1
        else: j -= 1
    return res


def make_clean(audio, out):
    """Soundtrack copy of the recording that cannot clip. Some exports (MP3/M4A/float WAV) hold peaks ABOVE 0 dBFS; converting them straight to
    16-bit cuts them off for good. The whole recording gets ONE gain so its peak is -1 dBFS (the waveform keeps its shape). Analysis still uses the raw copy."""
    import numpy as np
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(audio), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32)
    peak = float(np.abs(x).max()) if len(x) else 0.0
    gain = 0.0 if peak <= 0.891 else -20 * float(np.log10(peak)) - 1.0
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(audio), '-ac', '1', '-ar', '48000']   # full band for the soundtrack
    if gain: cmd += ['-af', f'volume={gain:.2f}dB']
    subprocess.run(cmd + [str(out)], check=True)
    if gain: print(f'recording peak {20 * float(np.log10(peak)):+.1f} dBFS: the soundtrack copy is lowered by {-gain:.1f} dB so nothing is clipped', flush=True)


def new_recording(P, audio):
    """A replaced recording must not reuse what was built from the old one. The hash of the given file is kept in data/audio.sha1; when it differs,
    the recognition cache is dropped and a hand-made segment_text.json is set aside (kept, not deleted)."""
    mark = P / 'data/audio.sha1'; h = hashlib.sha1(Path(audio).read_bytes()).hexdigest()
    old = mark.read_text(encoding='utf-8').strip() if mark.exists() else None
    if old and old != h:
        (P / 'data/asr_cache.json').unlink(missing_ok=True)
        print('the recording changed since the last run: it is transcribed again (afterwards redo the cues, the mix and the render)', flush=True)
        sf = P / 'data/segment_text.json'
        if sf.exists():
            sf.replace(P / 'data/segment_text.old.json'); print('data/segment_text.json belonged to the old recording: moved to segment_text.old.json', flush=True)
    mark.write_text(h, encoding='utf-8')


def unread_titles(S, toks, seg_of):
    """Short chapter-title / heading lines of which not ONE word was heard: probably the narrator did not read them."""
    starts = {c['line'] for c in S.get('chapters', [])[1:]}
    out = []
    for i, ln in enumerate(S['lines']):
        if ln.get('silent') or not (i in starts or ln.get('title')) or len(ln['text'].split()) > 8: continue
        mine = [k for k, (_, li) in enumerate(toks) if li == i]
        if mine and all(seg_of[k] is None for k in mine): out.append(i)
    return out


def apply_holds(S, words, segs, dur, wav_in, wav_out):
    """silent title lines: make sure there is a pause for the card. Returns (lines_extra, shift, notes, added_total)"""
    ins, notes, info = [], [], {}
    for i, ln in enumerate(S['lines']):
        if not ln.get('silent'): continue
        before = [w for w in words if w['line'] < i]; after = [w for w in words if w['line'] > i]
        prev = max(before, key=lambda w: (w['line'], w['e'])) if before else None; nxt = min(after, key=lambda w: (w['line'], w['s'])) if after else None
        hold = float(ln.get('hold', 2.4)); info[i] = (prev, nxt)
        if prev is None or nxt is None: continue
        pause = nxt['s'] - prev['e']
        if pause >= hold: continue
        a, b = prev['_seg'], nxt['_seg']
        if b > a:
            g, k = max((segs[q + 1][0] - segs[q][1], q) for q in range(a, b))
            ins.append(((segs[k][1] + segs[k + 1][0]) / 2, hold - pause)); notes.append(f'  line {i} ({ln.get("text", "")[:40]}): pause was {pause:.2f} s, added {hold - pause:.2f} s of silence at {ins[-1][0]:.2f} s of the original recording')
        else:
            notes.append(f'  line {i}: NO pause between the neighbouring lines in the recording (they sit in one unbroken stretch of speech at {prev["e"]:.1f} s): leave a pause there when recording, or cut the audio there')
    ins.sort()
    shift = lambda t: t + sum(d for p, d in ins if p <= t)
    total = sum(d for _, d in ins)
    if ins:
        with wave.open(str(wav_in), 'rb') as r: prm = r.getparams(); frames = r.readframes(r.getnframes())
        sr, bpf = prm.framerate, prm.sampwidth * prm.nchannels; out, last = [], 0
        for p, d in ins:
            f = int(round(p * sr)) * bpf; out.append(frames[last:f]); out.append(bytes(int(round(d * sr)) * bpf)); last = f
        out.append(frames[last:])
        with wave.open(str(wav_out), 'wb') as w: w.setparams(prm); w.writeframes(b''.join(out))
    else: shutil.copyfile(wav_in, wav_out)
    return info, shift, notes, total


def run(project, audio, lang='fa', engine='auto'):
    P = Path(project); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    if audio: new_recording(P, audio)
    try:                                                   # half-space (نیم‌فاصله): می‌کنی, کلمه‌ها ... fixed in text, caps and the manual segment file; changes are listed
        import fa_text; changed = []
        for ln in S['lines']:
            for k in ('text', 'caps'):
                if k in ln: ln[k], c = fa_text.fix(ln[k]); changed += c
        sf = P / 'data/segment_text.json'
        if sf.exists():
            seg_txt = [fa_text.fix(t)[0] for t in json.loads(sf.read_text(encoding='utf-8'))]; sf.write_text(json.dumps(seg_txt, ensure_ascii=False, indent=1), encoding='utf-8')
        if changed: (P / 'script.json').write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8'); print('half-space fixed: ' + ', '.join(sorted(set(changed))))
    except ImportError: pass
    wav = P / 'data/narration.wav'; raw = P / 'data/narration_raw.wav'          # raw = the recording as it is; wav = raw + pauses for silent title cards
    if audio: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', audio, '-ac', '1', '-ar', '24000', str(raw)], check=True)
    elif not raw.exists(): shutil.copyfile(wav, raw)
    clean = P / 'data/narration_clean.wav'
    if audio: make_clean(audio, clean)                     # for the soundtrack; analysis keeps using raw
    segs, dur = speech_segments(raw)
    print(f'{len(segs)} speech segments in {dur:.1f} s', flush=True)
    texts = transcribe_segments(raw, segs, lang, engine, cache=P / 'data/asr_cache.json')
    heard = [(w, k) for k, t in enumerate(texts) for w in t.split()]
    toks = [(w, i) for i, ln in enumerate(S['lines']) if not ln.get('silent') for w in ln['text'].split() if fa_norm(w)]
    seg_of = align_words([w for w, _ in toks], heard)
    unread = unread_titles(S, toks, seg_of)
    # words without a match: use the neighbours; budget by speech time so a dropped phrase is detected, not squeezed in
    speech = sum(e - s for s, e in segs); rate = sum(weight(w) for w, _ in toks) / max(speech, 1e-6)
    cap = [(e - s) * rate * 1.12 for s, e in segs]; used = [0.0] * len(segs)
    for (w, _), k in zip(toks, seg_of):
        if k is not None: used[k] += weight(w)
    assigned, flagged = list(seg_of), set()
    i = 0
    while i < len(toks):
        if assigned[i] is not None: i += 1; continue
        j = i
        while j < len(toks) and assigned[j] is None: j += 1
        lo = next((assigned[k] for k in range(i - 1, -1, -1) if assigned[k] is not None), 0)
        hi = next((assigned[k] for k in range(j, len(toks)) if assigned[k] is not None), len(segs) - 1)
        run = list(range(i, j)); Wr = sum(weight(toks[k][0]) for k in run)
        avail = sum(max(0.0, cap[q] - used[q]) for q in range(lo, hi + 1))
        if len(run) >= 3 and Wr > avail * 1.4 + 1:            # a whole phrase that has no room in the recording: it was not said
            flagged.update(run)
        else:                                                  # short run: the speech simply was not transcribed well; keep it in order
            blips = [q for q in range(lo + 1, hi) if not texts[q] and segs[q][1] - segs[q][0] < 0.45]   # a very short weak sound between the neighbours ("خب")
            if blips and Wr <= 4:
                for k in run: assigned[k] = blips[0]; used[blips[0]] += weight(toks[k][0])
                i = j; continue
            for k in run:
                w = toks[k][0]; place = next((q for q in range(lo, hi + 1) if used[q] + weight(w) <= cap[q] + 1e-9), hi if hi != lo else lo)
                assigned[k] = place; used[place] += weight(w)
        i = j
    for k in range(len(toks)):                       # monotone: a word cannot sit in an earlier segment than the word before it
        if k in flagged or assigned[k] is None: continue
        prev = max([assigned[q] for q in range(k) if q not in flagged and assigned[q] is not None] or [0])
        if assigned[k] < prev: assigned[k] = prev
    # Manual correction: data/segment_text.json = one string per speech segment (what the script says there). The tool writes its own guess to
    # data/segment_text.auto.json after every run: copy it to segment_text.json, fix the lines that are in the wrong segment, run again.
    auto = [' '.join(toks[k][0] for k in range(len(toks)) if k not in flagged and assigned[k] == sgi) for sgi in range(len(segs))]
    (P / 'data/segment_text.auto.json').write_text(json.dumps(auto, ensure_ascii=False, indent=1), encoding='utf-8')
    ov = P / 'data/segment_text.json'
    if ov.exists():
        txt = json.loads(ov.read_text(encoding='utf-8'))
        if len(txt) != len(segs): raise SystemExit(f'data/segment_text.json has {len(txt)} entries but the recording has {len(segs)} speech segments')
        flagged, assigned, kk = set(), [None] * len(toks), 0
        for sgi, t in enumerate(txt):
            for w in t.split():
                while kk < len(toks) and fa_norm(toks[kk][0]) != fa_norm(w): flagged.add(kk); kk += 1
                if kk >= len(toks): raise SystemExit(f'segment_text.json: word "{w}" (segment {sgi + 1}) is not in the script, or is out of order')
                assigned[kk] = sgi; kk += 1
        flagged.update(range(kk, len(toks)))
        print('using data/segment_text.json (manual assignment)')
    words = []
    for sgi, (s, e) in enumerate(segs):
        idx = [k for k in range(len(toks)) if k not in flagged and assigned[k] == sgi]
        W = sum(weight(toks[k][0]) for k in idx) or 1; acc = 0
        for k in idx:
            a = s + (e - s) * acc / W; acc += weight(toks[k][0]); b = s + (e - s) * acc / W
            words.append({'w': toks[k][0], 'line': toks[k][1], 's': round(a, 3), 'e': round(max(a + 0.04, b - 0.01), 3), '_seg': sgi})
    words.sort(key=lambda x: (x['line'], x['s']))
    info, shift, hold_notes, added = apply_holds(S, words, segs, dur, clean if clean.exists() else raw, wav)
    for w in words: w['s'] = round(shift(w['s']), 3); w['e'] = round(shift(w['e']), 3)
    lines = []
    for i, ln in enumerate(S['lines']):
        if ln.get('silent'):
            prev, nxt = info.get(i, (None, None))
            st = (prev['e'] + 0.25) if prev else 0.1; en = (nxt['s'] - 0.15) if nxt else st + float(ln.get('hold', 2.4))
            lines.append({'i': i, 'text': '', 'silent': True, 'start': round(st, 3), 'end': round(max(en, st + 0.3), 3)}); continue
        ws = [w for w in words if w['line'] == i]
        if ws: lines.append({'i': i, 'text': ' '.join(w['w'] for w in ws), 'start': ws[0]['s'], 'end': ws[-1]['e']})
        else: lines.append({'i': i, 'text': '', 'start': 0, 'end': 0})
    for w in words: w.pop('_seg', None)
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur + added + max(float(S.get('outro', 0.9)), S['ending'].get('seconds', 8) + S['ending'].get('logo', 3) if S.get('ending') else 0), 3), 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
    (P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8')
    rep = ['SPOKEN vs SCRIPT', '']
    for sgi, ((s, e), t) in enumerate(zip(segs, texts)):
        mine = ' '.join(toks[k][0] for k in range(len(toks)) if k not in flagged and assigned[k] == sgi)
        rep.append(f'{s:6.2f}-{e:6.2f}  heard : {t or "(too short to transcribe)"}\n{"":14}script: {mine}')
    if flagged:
        rep += ['', 'WORDS IN THE SCRIPT THAT WERE PROBABLY NOT SAID (left out of the captions):']
        for k in sorted(flagged): rep.append(f'  line {toks[k][1]}: {toks[k][0]}')
        rep.append('-> fix script.json (text + caps) to what was said, then run words.py again, or ask the speaker.')
    else: rep += ['', 'Every script word found a place in the recording.']
    if hold_notes: rep += ['', 'SILENT TITLE LINES (times above are from the original recording, before the pauses were added):'] + hold_notes
    if unread:
        warn = ['', 'WARNING: these title lines were probably NOT read (not one of their words was heard):'] + [f'  line {i}: {S["lines"][i]["text"]}' for i in unread]
        warn.append('-> ask the narrator. If they were not read: py silent_titles <project> --lines ' + ','.join(map(str, unread)) + ', then run words.py again.')
        rep += warn; print('\n'.join(warn))
    (P / 'data/spoken_diff.txt').write_text('\n'.join(rep), encoding='utf-8')
    (P / 'data/words.txt').write_text('\n'.join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<2d} {w['w']}" for w in words), encoding='utf-8')
    print('\n'.join(rep[-(len(flagged) + 4):] if flagged else rep[-1:]))
    if hold_notes: print('\n'.join(['silent title lines:'] + hold_notes))
    print(f'data/words.json: {len(words)} words, {len(flagged)} flagged · data/spoken_diff.txt written')
