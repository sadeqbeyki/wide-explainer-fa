# Known issues and open items (wide-explainer-fa)

Rule: every problem or missing feature found while using the skill is logged here with a status. Fix it in the skill, then mark it done with the version. Nothing is left only in a chat.

| # | item | status |
|---|---|---|
| 1 | Windows: Python read files with the legacy code page and crashed on Persian text (`UnicodeDecodeError` in estimate.py) | **fixed in 0.1.1 and confirmed on the person's Windows 11** (selftest passed) |
| 2 | `scripts/py` was a Unix shell wrapper | **fixed in 0.1.1**: use `node scripts/wide.mjs py <script>` (works on Windows) |
| 3 | Render speed | **measured on the person's PC** (Windows 11, i5-4590, HD 4600): drawing takes 32-56 ms per frame (~20-30 fps before encoding), about 5x faster than the 1-core test sandbox. Expect a 10-min video in roughly 15-25 min with `--jobs 3` (still to be confirmed by the first real render: record the real time here) |
| 4 | GitHub Actions render workflow | written, **never run**. Probably not needed given item 3; keep as a backup |
| 5 | Persian word timing on a real 10-15 min recording | aligner is segment based, tested on short recordings only: check `data/spoken_diff.txt` and the sheet after the first long recording |
| 6 | Source verification (requested) | **built in 0.2.0** (`scripts/sources.py`, gate in `words.py`); tested with a local page (pass, wrong quote, missing spoken name, missing intro term, unsourced figure). **Not yet tested on real websites**; known limits: PDFs and paywalled pages need `manual: true` + `manual_note`; the figure detector is a heuristic (a false alarm is cleared with `"nosrc": reason`); it checks that the quote exists on the page, not that the paper's *interpretation* is right: Claude still reads the source |
| 7 | Element library promotion | built in 0.1.1 (`promote`), **untested with a real element** |
| 8 | Real example of the full chain with a voice recording (words.py on Windows) | not tested: `setup` passed on Windows (whisper model OK), `words.py` not yet run there |
| 9 | Photos / logos | none bundled; `assets/photos/manifest.json` supported; licences are the person's job. Brand handle/logo not set (`channel/brand.md`) |
| 10 | End screen is a placeholder layout | tiles are guides: the real elements are placed in YouTube Studio; check the zones against Studio's end-screen editor once |
