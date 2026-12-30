"""Noise removal for a recording (DeepFilterNet's `deep-filter`, then a 60 Hz high-pass). No EQ and no compressor.

  node scripts/wide.mjs py voice_cleanup <in.wav> [more ...] [--out <folder>] [--clean auto|on|off]
Writes <folder>/<name>.clean.wav (default renders/voice) at -18 LUFS, for listening. `words.py --audio` calls prepare() itself.

auto: the pauses are measured. Less than 45 dB under the speech = noisy -> denoise. Otherwise (Windows "audio enhancements",
a gate, or a very quiet room) the recording is left as it is. The deep-filter binary is NOT downloaded by itself."""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace')
import argparse, os, shutil, subprocess, tempfile
from pathlib import Path
import numpy as np

CLEAN_DB = 45
URL = 'https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-x86_64-pc-windows-msvc.exe'
SHA256 = '75e11fa16445f560cb6b021521ddb89e89270d13b83089705d98776f58fd7915'   # of the Windows file above


def ff(*a):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *map(str, a)], capture_output=True, check=True)


def pause_depth(audio):
    """How many dB the pauses (10th percentile of 30 ms frames) lie under ordinary speech."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(audio), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    lv = 10 * np.log10(np.mean(np.lib.stride_tricks.sliding_window_view(x, 480)[::160] ** 2, axis=1) + 1e-12)
    return float(np.percentile(lv[lv > lv.max() - 35], 75) - np.percentile(lv, 10))


def binary(project=None):
    exe = 'deep-filter.exe' if os.name == 'nt' else 'deep-filter'
    places = [os.environ.get('DEEP_FILTER'), Path(project or '.') / 'voice-tools' / exe, Path.home() / '.wide-explainer' / 'voice-tools' / exe]
    return next((str(Path(p).resolve()) for p in places if p and Path(p).is_file()), None)


def how_to_get():
    return (f'deep-filter was not found. Download it yourself (about 27 MB, ask the owner first):\n  {URL}\n  SHA-256 {SHA256}\n'
            f'  and save it as {Path.home() / ".wide-explainer" / "voice-tools" / ("deep-filter.exe" if os.name == "nt" else "deep-filter")}')


def denoise(audio, out, exe):
    with tempfile.TemporaryDirectory() as t:
        mono = Path(t) / 'v.wav'; ff('-i', audio, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', mono)
        subprocess.run([exe, '-D', '-o', str(Path(t) / 'df'), str(mono)], capture_output=True, check=True)   # -D: delay compensation
        ff('-i', Path(t) / 'df' / 'v.wav', '-af', 'highpass=f=60', '-c:a', 'pcm_f32le', out)


def prepare(audio, project, mode='auto'):
    """The file that words.py should use: the recording itself, or a denoised copy in <project>/data."""
    if mode == 'off': print('noise removal: off'); return str(audio)
    depth = pause_depth(audio)
    if mode == 'auto' and depth >= CLEAN_DB:
        print(f'noise removal: not needed (pauses {depth:.0f} dB under the speech). If you still hear noise: --clean on'); return str(audio)
    exe = binary(project)
    if not exe:
        if mode == 'on': raise SystemExit(how_to_get())
        print(f'WARNING: the recording is noisy (pauses only {depth:.0f} dB under the speech) and was NOT cleaned.\n{how_to_get()}'); return str(audio)
    out = Path(project) / 'data' / 'narration_denoised.wav'; out.parent.mkdir(exist_ok=True)
    denoise(audio, out, exe)
    print(f'noise removal: done (pauses {depth:.0f} dB -> {pause_depth(out):.0f} dB under the speech). Your file is unchanged; --clean off skips this')
    return str(out)


def level(src, out, target=-18.0):
    """A static gain to the target loudness, so that files can be compared by ear."""
    now = float(ff('-i', src, '-af', 'ebur128', '-f', 'null', '-').stderr.decode('utf-8', 'replace').rsplit('I:', 1)[1].split('LUFS')[0])
    ff('-i', src, '-af', f'volume={target - now:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', out)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('audio', nargs='+'); ap.add_argument('--out', default='renders/voice')
    ap.add_argument('--clean', default='auto', choices=['auto', 'on', 'off'])
    a = ap.parse_args(); out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for f in a.audio:
        with tempfile.TemporaryDirectory() as t:
            (Path(t) / 'data').mkdir()
            if (Path('voice-tools')).is_dir(): shutil.copytree('voice-tools', Path(t) / 'voice-tools')
            dst = out / (Path(f).stem + '.clean.wav'); level(prepare(f, t, a.clean), dst); print(f'{f} -> {dst}')


if __name__ == '__main__':
    main()
