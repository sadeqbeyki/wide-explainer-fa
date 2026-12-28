# Voice clean-up (accepted by the owner, 2026-12-28)

Status: used by hand on one project (attention-1); in the kit since 2026-12-28 as `scripts/voice_cleanup.mjs`.

## Recording settings that worked (Audacity, Windows)
- Windows input volume 80, Audacity recording slider -12, Windows "audio enhancements" OFF.
- One WAV per section (00 = intro, 01-04 = chapters, 05 = wrap-up), 3 s of silence at the start of each.
- Result: peak about -6 dB, no clipping, room noise about -51 dBFS. At the first try (hotter input) the take clipped.

## Chain
1. 48 kHz mono.
2. DeepFilterNet 0.5.6, `deep-filter` binary from the GitHub release (about 27 MB), with `-D` (delay compensation).
3. ffmpeg: `highpass=f=60,bass=g=4.2:f=170,highshelf=f=3700:g=-4.5,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=180,volume=11.5dB,alimiter=limit=0.84:level=false`
4. After the mix, set the whole video to -14 LUFS with a STATIC gain plus limiter.

The EQ and gain were tuned to this voice and microphone ("a bit louder and deeper, less sharp"). For another voice or microphone, make short A/B samples and let the owner choose.

## What did not work
- `loudnorm` in one pass (dynamic mode) after `afftdn`: raised the silences to speech level (loud TV-static hiss).
- `arnndn` (bd.rnnn): hiss still audible, voice sounded sharp.

## How to run (from the project folder)
`.\wide.cmd run voice_cleanup 01.wav 02.wav` writes `renders/voice/<name>.clean.wav`, each at -18 LUFS (`--lufs` changes it). Run it on every recording BEFORE alignment, and use the clean files from then on.
The `deep-filter` binary is a separate, explicit download (the script prints the link); it is looked for in `voice-tools/` of the project, in `~/.wide-explainer/voice-tools/`, or at `DEEP_FILTER`.
