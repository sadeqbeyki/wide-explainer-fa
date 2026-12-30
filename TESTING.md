# What to test in 0.14.0 (Windows, PowerShell)

Tests ran **on Linux only**. The real `deep-filter.exe`, Windows and Audacity were not run. Make a **new** project.

| # | run | expected |
|---|---|---|
| D | copy `deep-filter.exe` to `$HOME\.wide-explainer\voice-tools\`, then `.\wide.cmd py voice_cleanup noEnhance-withNoice.wav noEnhance-withoutNoice.wav Enhance-withNoice.wav` | the first two say "noise removal: done", the third "not needed"; three files at equal loudness in `renders/voice` |
| E | `.\wide.cmd py words . --audio noEnhance-withNoice.wav` | same message; alignment as before; breaths lowered after mix |
| F | render a part | no black frames |

# What to test in 0.13.0 (Windows, PowerShell)

All tests passed **on Linux only** (`test --dev`). Nothing was run on Windows, on claude.ai or in Audacity. Make a **new** project: old projects keep their own `tools/mix.py`.

| # | run | expected |
|---|---|---|
| A | record as in `references/recording.md`, then `.\wide.cmd py audio_check C:\path\rec.wav` | peak about -1 dBFS |
| B | `.\wide.cmd py words . --audio ...`, `node tools/capture.mjs cues`, `.\wide.cmd py mix .` | breaths much quieter; no word ending or soft first letter cut |
| C | set `"breaths": 20`, then `0`, mix again | more reduction, then none |

## From 0.12.0 and earlier (still untested on Windows)
Set the folder first, in your test copy, then make a new project:
```powershell
cd C:\path\to\wide-explainer-fa
node scripts/wide.mjs doctor
node scripts/wide.mjs selftest
node scripts/wide.mjs new test12 --style toolemi-wide
cd $HOME\wide-explainer-videos\test12
```

| # | run | expected |
|---|---|---|
| 1 | `.\wide.cmd py audio_check C:\path\rec.m4a --project .` | length, peak, loudness; `RESULT OK` or `NOTE` lines |
| 2 | `.\wide.cmd py words . --audio C:\path\rec.m4a` (your script) | the computer stays usable; the voice has no crackle on loud words |
| 3 | the same with a recording that skips one chapter title | `WARNING: these title lines were probably NOT read` |
| 4 | `$p = Start-Process cmd.exe -ArgumentList '/c run-job.cmd py words . --audio C:\path\rec.m4a' -WorkingDirectory . -WindowStyle Hidden -PassThru; $p.PriorityClass = 'BelowNormal'` then `Get-Content review\job.log -Tail 5 -Encoding UTF8` | `STARTED`, later `FINISHED exit=0` |
| 5 | set `"layout": "side"` in `thumb.json`, put a picture in `assets`, `.\wide.cmd thumbnail .` | picture left, title right; try `"artStyle": "mist"` |
| 6 | a rule written in a UTF-8 file: `.\wide.cmd prefer --from rule.txt` | the Persian text is correct in `channel\rules\preferences.md` |

Your existing projects keep their own `tools/` and `src/`: the mix limiter, stamp, caption, variety and thumbnail changes reach only new projects, and they have no `run-job.cmd`.

Log every problem with `.\wide.cmd issue add --from problem.txt --status open`.

## New in 0.12.0 (never run on Windows)
| # | run | expected |
|---|---|---|
| 7 | `.\wide.cmd py words . --audio C:\path\rec.m4a`, `node tools/capture.mjs cues`, `.\wide.cmd py mix .` | clean, full voice |
| 8 | render the end of a video whose channel pack has `ending` | suggestions, then the typed card after the voice, then the logo |
| 9 | `node tools/paper_shot.mjs <url of an open article> --quote-file q.txt assets/p1.png` | the picture shows the sentence; `p1.json` holds its boxes |

## Still untested from earlier releases
The full voice chain on a fresh Windows PC (row 8), real journal pages with `sources verify`, `import_docx` with a real draft (row 12), GitHub Actions render (row 4).
