# YouTube long-form: structure and delivery (5-15 min)

These are working principles for the channel's videos. They are structure guidance, not statistics; when a number or a claim about "what YouTube rewards" matters, verify it in YouTube's own Help pages / Creator Academy before relying on it.

## Structure of a 5-15 minute video
1. **Hook (0-30 s):** the question or the surprise, in the first sentence; no greeting, no channel intro first. Promise only what the video delivers.
2. **Map (10-20 s):** say the steps («سه گام داریم: ...»). This becomes the `steps` shot and the chapters.
3. **Chapters** (2-5; each 1.5-4 min): chapter card → claim → evidence (source named aloud + on screen) → one-line recap. Open a small question at the end of a chapter that the next one answers.
4. **Result + one call to action** (what to do / what to watch next). Then the end screen (last 20 s, tiles left free).
Rhythm: a new picture every 3-9 s; change the *kind* of picture (figure → chart → page → text) at least every third shot; a paper-world breath after a dense chapter.

## Chapters (YouTube chapters)
≥ 3 chapters, first at `0:00`, each ≥ 10 s; titles in the description as `0:00 عنوان`. `node tools/capture.mjs chapters` prints them from `script.json`.

## Sources (the channel's rule)
Name every statistic's source **aloud**, in the sentence, before the number: who (name), what it is (a survey, a meta-analysis...), when, compared to what; and show a sourceCard while it is named. Put the links in the description. Verify the figure in the original source before it enters the script (the verification step comes before writing, never after recording).

## Subtitles
`node scripts/wide.mjs py scripts/srt.py <project>` → `renders/subs/fa.srt` (+ `.vtt`). Upload in Studio → Subtitles → Persian. On-screen phrases are design; the subtitle file is the accessible full text.

## Thumbnail
`node tools/capture.mjs thumb review/thumb.jpg <t> "عنوان کوتاه (≤ ۴ کلمه)" ["زیرعنوان"]` → 1280×720 JPEG from a night-world frame at time `t` (no caption, no mark) with a big Lalezar title on the right. Rules: one idea, ≤ 4 words, readable at 160 px wide, no clutter, amber word for the key word; choose a frame with one clear figure. Check it small. Keep it under 2 MB.

## Final delivery package (made last, at the end)
1. `renders/final.mp4` (1080p, 24 fps, AAC) · 2. thumbnail JPEG (+ 2 variants) · 3. three title options (≤ 60 characters, keyword first) · 4. description: two hook lines, chapters, sources with links, hashtags (3-5; the first three show above the title) · 5. `fa.srt` · 6. a pinned comment suggestion (the question that continues the video).
