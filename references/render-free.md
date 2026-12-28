# Rendering without a strong computer and without paying

Measured on a 1-core, no-GPU sandbox (software canvas): **full quality ≈ 2.5 frames/s, draft (half size) ≈ 6 frames/s.** A 10-minute video is 14,400 frames: ≈ 95 min full on one such core. On a normal laptop with 4+ cores `render_parts` is 3-4× faster.

## For the channel owner's PC (Windows 11, i5-4590 = 4 cores, 16 GB, Intel HD 4600)
Chrome draws on the CPU here, so the 4 cores matter and the GPU does not. Use 3 parallel jobs (`--jobs 3`, leave one core for Windows). Measured on this PC: drawing takes 32-56 ms per frame (`capture.mjs bench`), about 5x faster than the 1-core test machine, so a 10-minute film takes about 10-15 minutes and cloud rendering is **optional**. 

**Real render times on this PC** (one project, a 672 s video, `--jobs 3`): 4 draft parts of 25 s took 47 s; 19 full parts of 30 s took about 687 s (under 12 minutes). So plan **about as long as the video itself** for a full render. Other computers differ.

## Order of work (cheap → expensive)
1. **Estimated timing + `capture.mjs sheet`** (seconds): check every shot before any recording.
2. **Draft render of one chapter** (`render_parts.mjs <proj> out.mp4 --draft --to 90`): half-size, about 6 fps.
3. Record the voice, `words.py --audio`, fix the script to what was said.
4. **Final render in parts** (below). Parts are cached: if the computer sleeps or the command is stopped, run it again and it continues.

## Option A — your own computer (free, slow but safe)
`node scripts/render_parts.mjs <project> renders/final.mp4 --seconds 30 --jobs 2` (jobs = CPU cores − 1, each is a separate Chrome). Leave it running overnight; `--budget 280` stops starting new parts after 280 s for environments with a command time limit (run the same command again to continue).

**If your shell stops long commands** (about 60 s), every new project has `run-job.cmd`: it runs one `wide.cmd` command in the background and logs STARTED / FINISHED to `review\job.log` (the start line is written at the top of the file).

## Option B — GitHub Actions (free cloud, parallel) — the best option for a weak computer
`.github/workflows/render.yml` renders the video in N parallel parts on GitHub's free runners and gives you a video-only file. **Your voice never leaves your computer**: the cloud only needs `script.json`, `data/lines.json`, `data/words.json` (timing) — no audio.
1. Create a GitHub repo (public = unlimited free minutes; private = ~2000 free minutes/month). Copy this `.github/` folder and put the project folder at `video/` (without `data/narration.wav` and `data/mix.wav`).
2. Actions → *render video* → Run workflow → parts = 8 (10 minutes of film ≈ 8 jobs × ~12 min).
3. Download the artifact `video-only` → `video.mp4`.
4. On your computer: `ffmpeg -i video.mp4 -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest final.mp4` (a few seconds, no re-encoding).
Status: written and reviewed, **not yet run on GitHub** (this environment has no access to it). Run it once on the example project before trusting it with a real video, and tell the skill what happened.

## Option C — Google Colab (free, GPU not needed)
Same idea as B in a notebook: install Node 22 + ffmpeg, upload the project (no audio), run `render_parts.mjs --jobs 2`, download. Slower than B and sessions expire; use it only if GitHub is not an option.

## Making any render cheaper
Fewer simultaneous elements per shot; avoid `shadowBlur` on big shapes; keep `glow()` paths simple; `FPS=15` (env) renders 40 % faster with limited-animation motion (not recommended for the final). No paid API or AI model is needed anywhere in the pipeline.
