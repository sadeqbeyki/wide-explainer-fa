# Recording the narration (give this to the narrator, in their language)

Windows and Audacity 4. The values are the ones that worked for the owner; menu names were not run in Claude's sandbox, so ask the person to report any that differ.

## Once: Windows
1. Settings → System → Sound → **Input** → choose the microphone.
2. **Audio enhancements: Off.** (The kit removes noise itself, on a copy, and it can be redone. Windows removes it for good and differs from PC to PC.)
3. **Input volume: 80.**

## Once: Audacity
- Audio Setup: the same microphone, mono; headphones for listening.
- Preferences: sample rate 48000 Hz, sample format 32-bit float.
- Recording level slider: **-12**.

## Before every recording
- Quiet room; close the window, turn off fans; phone on silent. Same place and distance every time.
- Microphone a little to the side of the mouth (softer breaths and pops).
- Read one loud sentence: the meter's peaks should be between **-12 and -6 dB**. Never up to 0.
- A new, empty project.

## While recording
- **3 seconds of silence** at the start, without moving.
- A mistake: stop a moment and say the whole sentence again (then delete the bad one).
- One take per section is fine (easier to redo). Put the good takes one after another on **one** track.

## After recording
1. No compressor, no noise reduction, no EQ, and do not cut breaths by hand: the kit does the sound.
2. Delete every other track and old take. "Full project audio" exports everything in the project.
3. Select all → Effect → Volume and compression → **Normalize**, peak **-1 dB**.

## Export
File → Export audio (Ctrl+Shift+E): "Export full project audio", **WAV**, **mono**, **48000 Hz**, 32-bit float (24-bit is fine).
Listen to the exported file once before sending it.

## Then (Claude or the terminal)
- Level and peak: `.\wide.cmd py audio_check <file>`
- Alignment, with noise removal when needed: `.\wide.cmd py words . --audio <file>` (`--clean on|off` to decide yourself).
- Hear the cleaned voice alone: `.\wide.cmd py voice_cleanup <file>` → `renders/voice/<name>.clean.wav`.

## Noise removal tool (one download)
`deep-filter` 0.5.6 (about 27 MB, MIT / Apache-2.0, github.com/Rikorose/DeepFilterNet releases). Save as `%USERPROFILE%\.wide-explainer\voice-tools\deep-filter.exe`. Without it the recording is used as it is, with a warning.
