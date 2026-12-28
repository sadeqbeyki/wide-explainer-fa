#!/usr/bin/env python3
"""Look at a recording BEFORE `words.py --audio`. It changes nothing.

    node scripts/wide.mjs py audio_check <recording> [--project <proj>]

Prints length, channels, peak (read in float, so a peak above 0 dBFS is seen), loudness, the gap between speech and the quiet parts and,
with --project, the speaking rate against the script. NOTE lines say what is worth asking the person for (a better export).
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')
import argparse, json, re, subprocess
from pathlib import Path

SR = 24000


def run(cmd):
    return subprocess.run(cmd, capture_output=True)


def main():
    import numpy as np
    ap = argparse.ArgumentParser(); ap.add_argument('recording'); ap.add_argument('--project'); a = ap.parse_args()
    audio = Path(a.recording)
    if not audio.exists(): raise SystemExit(f'file not found: {audio}')
    meta = json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,channels,sample_rate:format=duration', '-of', 'json', str(audio)]).stdout or b'{}')
    st = (meta.get('streams') or [{}])[0]; dur = float((meta.get('format') or {}).get('duration') or 0)
    x = np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', str(audio), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']).stdout, dtype=np.float32)
    if not len(x): raise SystemExit('ffmpeg could not decode this file')
    peak = 20 * np.log10(max(float(np.abs(x).max()), 1e-9)); over = int((np.abs(x) > 1.0).sum())
    log = run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(audio), '-af', 'ebur128', '-f', 'null', '-']).stderr.decode('utf-8', 'ignore')
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', log); lufs = float(m[-1]) if m else None
    win = SR // 20; n = len(x) // win; gap = None
    if n:
        rms = np.sqrt((x[:n * win].reshape(n, win).astype(np.float64) ** 2).mean(axis=1) + 1e-12)
        gap = 20 * np.log10(np.percentile(rms, 90) / np.percentile(rms, 5))
    print(f"file     : {audio.name}\nformat   : {st.get('codec_name')}, {st.get('channels')} ch, {st.get('sample_rate')} Hz, {int(dur) // 60}:{int(dur) % 60:02d} ({dur:.1f} s)")
    print(f'peak     : {peak:+.1f} dBFS, {over} samples above 0 dBFS')
    if lufs is not None: print(f'loudness : {lufs:.1f} LUFS')
    if gap is not None: print(f'speech above the quiet parts: {gap:.0f} dB')
    notes = []
    if over: notes.append('above full scale: words.py lowers the soundtrack copy so nothing is clipped, but ask for an export with the peak at -1 dBFS next time.')
    if lufs is not None and lufs < -30: notes.append('very quiet: the voice is levelled later, and its noise gets louder with it.')
    if gap is not None and gap < 25: notes.append('less than 25 dB between speech and the quiet parts (noise, room, heavy compression): pause detection may be unsure.')
    if a.project and (Path(a.project) / 'script.json').exists():
        S = json.loads((Path(a.project) / 'script.json').read_text(encoding='utf-8'))
        words = sum(len(l.get('text', '').split()) for l in S['lines'] if not l.get('silent'))
        print(f'script   : {words} spoken words, {words / dur if dur else 0:.2f} words per second')
    for t in notes: print('NOTE  ' + t)
    print('RESULT ' + ('NOTE' if notes else 'OK'))


if __name__ == '__main__':
    main()
