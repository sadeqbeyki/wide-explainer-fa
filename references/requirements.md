# What the person's computer needs (give this BEFORE any work starts)

Everything runs on the person's own computer: commands are given for **PowerShell** on Windows (and a terminal on macOS/Linux) as copy-paste blocks. Claude's own sandbox is only for checks, never the place where the video is produced.

| Tool | Why | Check (PowerShell) | Windows (PowerShell) | macOS | Linux | Link |
|---|---|---|---|---|---|---|
| Node.js 22+ | runs the skill and the renderer | `node --version` | `winget install -e --id OpenJS.NodeJS.LTS` | `brew install node` | LTS from nodejs.org | https://nodejs.org/en/download |
| ffmpeg + ffprobe | audio and video | `ffmpeg -version` | `winget install -e --id Gyan.FFmpeg` | `brew install ffmpeg` | `sudo apt install ffmpeg` | https://ffmpeg.org/download.html |
| Chrome or Edge | draws the frames; also reads sites that refuse plain programs | `Get-Command chrome` (or open Edge) | `winget install -e --id Google.Chrome` | `brew install --cask google-chrome` | `sudo apt install chromium` | https://www.google.com/chrome/ |
| Python 3.10+ | timing, sources, subtitles | `python --version` | `winget install -e --id Python.Python.3.12` | `brew install python@3.12` | `sudo apt install python3 python3-venv python3-pip` | https://www.python.org/downloads/ |
| Git (optional) | only to publish the skill or your projects | `git --version` | `winget install -e --id Git.Git` | `brew install git` | `sudo apt install git` | https://git-scm.com/downloads |

## How to ask
1. Ask which of these the person already has (a tappable multi-select; if they are unsure, give them this one line to paste back: `node --version; ffmpeg -version; python --version`).
2. For every missing one give the line from the table for their system, plus the link. `winget` comes with Windows 10/11 (App Installer); if `winget` is not found, use the link.
3. After installing, the person must **close PowerShell and open a new window** (the PATH is only read at start).
4. Then, from the skill folder: `node scripts/wide.mjs doctor` (it lists what is still missing, with the exact command), then `node scripts/wide.mjs setup`, then `node scripts/wide.mjs selftest`.

## PowerShell notes
- Inside a video project, run the skill's commands with `.\wide.cmd <command>` (written there by `new`; it works even when PowerShell blocks scripts). `.\wide.ps1` does the same but Windows may answer «running scripts is disabled»: then use `wide.cmd`, or run once `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- Examples from a project folder: `.\wide.cmd py sources verify .` · `.\wide.cmd py estimate .` · `.\wide.cmd doctor` · `.\wide.cmd issue list --open`.
- Reading a Persian file: Windows PowerShell 5.1 shows UTF-8 garbled (`Ø³Ù‡`) without the encoding. Always: `Get-Content <file> -Encoding UTF8`. Only the display is wrong, the file is fine. Writing: `Set-Content <file> <text> -Encoding UTF8`.
- Times for `frames` must be quoted: `.\wide.cmd run capture frames review/full "1.2,8.4"`.
- Persian text in a PowerShell redirect (`>`) can be saved in the wrong encoding: write files through the tools (`issue add`, the scripts), not with `>`.
