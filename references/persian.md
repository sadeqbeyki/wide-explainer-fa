# Persian (فارسی) long videos: rules for wide-explainer-fa

Read this whole file before planning any video with `"lang": "fa"` in script.json. 

## 1. How the pipeline treats Persian
| step | how |
|---|---|
| voice | **the person records their own voice** (own-recording mode), or a captions-only draft first. No AI voice is used. |
| word timing | `fa_align.py`: speech segments from the pauses → multilingual Whisper turbo per segment (sherpa-onnx, model from GitHub) → fuzzy alignment to the script → words inside a segment share its time by length. Usually within a few tenths of a second; check the contact sheet. A 10-minute recording takes a few minutes on a normal laptop. |
| fonts | Shabnam (captions, labels), Lalezar (big numbers, titles), SG Kara Light (notes), Vazirmatn (Latin names and sources): all SIL OFL |
| captions on screen | KEY PHRASES (2-7 words), right → left, letterSpacing always 0 (spacing breaks joined letters) |
| subtitles for YouTube | `scripts/srt.py` → `fa.srt` + `fa.vtt` from the real word times (full narration, 2 rows, ≤ 38 characters) |
| render | headless Chrome frame by frame + ffmpeg; `scripts/render_parts.mjs` for long videos (parts, parallel, resumable) |

## 2. After the person records: ALWAYS compare what was said with the script
People change words while recording (a dropped phrase, "نه می‌خوای" → "نمی‌خوای"). If you align the old text, every caption after the change drifts.
1. `node scripts/wide.mjs py scripts/words.py <proj> --audio their_voice.m4a`
2. Read `data/spoken_diff.txt`: per speech segment, what Whisper heard and which script words were placed there, plus **"words probably not said"**.
3. Fix `script.json` (`text` and `caps`) to what was actually said, rerun `words.py` (the ASR is cached, so it takes seconds), and tell the person what differed. A change of wording with the same meaning is fine; say it and move on.
4. Very weak or short sounds ("خب") are found as their own tiny segment; if a word is in the script but nowhere in the audio, ask.
5. Words in the wrong segment: copy `data/segment_text.auto.json` to `data/segment_text.json`, move the words to the segment where they were really said (one string per speech segment, same order), run `words.py` again.
   Numbers written as digits (`206`, `24,483`) are timed by how long they take to SAY (num_fa), so they can stay as digits in the script.
6. Half-space is fixed automatically in text, caps and segment_text.json (`scripts/fa_text.py`: میکنی → می‌کنی, کلمه ها → کلمه‌ها; words like میانگین/میز are left alone) and the changes are listed: check them.
7. Only then write `src/shots.js` (it uses `Wd('کلمه', line)`: the word must exist in the lines).
Whisper's raw spelling is often wrong in Persian (it wrote «محارک» for «مهارت»): it is only used to find WHERE words are; captions always use the script's spelling.

## 3. Writing the Persian script
General rules for spoken Persian (a channel pack may add its own rules: read `rules/` in the installed pack first):
- **Natural spoken Persian, not translated English.** Write how a friend talks (می‌کنه، می‌شه). No word-for-word English structure; read each line aloud in your head.
- Numbers as they are said (هفت، نه ۷) and short enough for one breath; units spoken.
- Half-space (ZWNJ ‌) in می‌کنه، کلمه‌ها، فیس‌لس; Arabic ي ك never; Persian digits only inside on-screen labels.
- Foreign names the speaker will say in English stay Latin in the script (`Claude`); if they say it Persian-style, write it Persian.
- A line is one beat of the video (usually one shot, sometimes two); ~2.6 words per second when read naturally: 5 min ≈ 780 words, 10 min ≈ 1560, 15 min ≈ 2340.
- No translated idioms, no stacked ezafe chains; split a long sentence at "که / و / ولی".
- A statistic or claim worth trusting names its source in the line itself; a listener cannot scroll back, so introduce what a thing is before referring to it. (Good practice for any channel; stricter versions belong in a channel pack.)

## 4. Key-phrase captions (`caps`) and chapters
- Long videos do NOT caption every word. Each line has `caps`: a few phrases that carry the point (`*` marks the one amber word, `|` starts the next phrase). 2-7 words each. Lines with `"nocap": true` show none (chapter titles, a moment where the picture speaks).
- The phrase's FIRST word must be spelled exactly like the spoken word in `text` (that is how it finds its time), and must not repeat an earlier word of the line that could match first («و»، «رو»، «یه»: start the phrase on another word). The first phrase of a line always starts with the line.
- No « » at the edges of a phrase; drop "،".
- `chapters` in script.json: `[{ "title": "...", "line": N }]` (line = the line where the chapter starts; the first must be line 0). YouTube needs ≥ 3 chapters, the first at 0:00, each ≥ 10 s. `node tools/capture.mjs chapters` prints them ready for the description.
- A chapter-title line is short and spoken («فصل دوم: شواهد»); give it `"gap": 1.4` so the card has time on screen.

## 5. QA checklist for Persian frames
- Words in the right order (first word on the right), letters joined, no gaps inside words, ZWNJ intact, digits readable.
- The caption on the word being said (compare against `data/words.txt`).
- On-screen Persian labels in Vazirmatn, not a fallback font; quotes « » not mirrored; numbers not reversed.
- Nothing important below y = 850 (the caption zone starts there; the player controls cover the bottom 110 px) and nothing in the top right corner (YouTube cards).

## 6. Delivering
At the end (the person asks for this last): 3 title options (≤ 60 characters, the keyword first, no clickbait the video does not deliver), the description (first two lines = the hook; chapters; sources with links; hashtags), the thumbnail (`capture.mjs thumb`), `fa.srt`. See references/youtube.md.
