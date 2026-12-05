# Known issues and open items (wide-explainer-fa)

Rule: every problem or missing feature found while using the skill is logged here with a status. Fix it in the skill, then mark it done with the version. Nothing is left only in a chat.

| # | item | status |
|---|---|---|
| 1 | Windows: Python read files with the legacy code page and crashed on Persian text (`UnicodeDecodeError` in estimate.py) | **fixed in 0.1.1** (UTF-8 forced everywhere, tested with a legacy locale); needs re-confirmation on the person's Windows 11 |
| 2 | `scripts/py` was a Unix shell wrapper | **fixed in 0.1.1**: use `node scripts/wide.mjs py <script>` (works on Windows) |
| 3 | Render speed on weak machines | measured on 1 core without GPU: ~2.5 fps full / ~6 fps draft. The person's PC (i5-4590, 4 cores, Intel HD 4600): expect ~3 parallel jobs ≈ 7 fps → a 10-min video ≈ 35-45 min; **not yet measured on it** (run `node tools/capture.mjs bench` and a 10 s draft, send the numbers) |
| 4 | GitHub Actions render workflow | written, **never run**; first run may need small fixes. Only needed if local rendering turns out too slow |
| 5 | Persian word timing on a real 10-15 min recording | aligner is segment based, tested on short recordings only: check `data/spoken_diff.txt` and the sheet after the first long recording |
| 6 | **Source verification feature** (requested) | **not built**. Today a manual step (`channel/rules/script-rules.md` rule 4). Planned: `sources.json` per video (link, exact figure, what it is, who, year, date checked), a checker that opens each link and compares the figure, a gate that blocks recording until every figure in the script is listed, and the source card text generated from it |
| 7 | Element library promotion | built in 0.1.1 (`promote`), **untested with a real element** |
| 8 | Real example of the full chain with a voice recording (words.py on Windows) | not tested: `setup` passed on Windows (whisper model OK), `words.py` not yet run there |
| 9 | Photos / logos | none bundled; `assets/photos/manifest.json` supported; licences are the person's job. Brand handle/logo not set (`channel/brand.md`) |
| 10 | End screen is a placeholder layout | tiles are guides: the real elements are placed in YouTube Studio; check the zones against Studio's end-screen editor once |
