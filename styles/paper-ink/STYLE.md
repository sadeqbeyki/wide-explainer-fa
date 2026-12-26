# Paper & Ink (id: paper-ink) — کاغذ و مرکب · YouTube, 16:9, 1920×1080, 24 fps

**Idea:** one thought, drawn by hand, on a lot of empty paper. For philosophy, psychology, sociology and politics: the picture leaves room to think. Built from the owner's 73 reference pictures (fine ink line on cream, a single red sun, tiny people in big spaces). All drawings are original code.

> Canvas, safe zones, captions, sound and sources are common to all styles (`references/style-common.md`). **Where that file and this one differ, this one wins.** The drawing kit is in `references/ink.md`.

## The worlds are turned around
- **Paper is the default** (shot without `light`). About 90 % of the film.
- `light: true` means **night** here: a rare dark page for loss, fear, the unconscious. At most one or two short runs per video, never the chapter rhythm.
- `tint:` pale watercolour pages (teal, plum, forest, indigo, rust) mark a chapter.
- No glow, no drifting mist. Halos become watercolour blots (`blot`).

## Colour
Paper `#F3EEE3` · ink `#1F1C18` · thin ink `#6A6358` · **brick red `#A83E2B`, the only accent** · washes: blue `#587A8C`, rose `#C0705F`, green `#4C7352` (small, quiet, never a second accent).
One red thing per shot: the one the sentence is about.

**Icon colour (agreed with the owner, 2026-12-26):** one colour per icon. Its natural colour in this palette if it has one (leaf green, water blue, flame ochre `gold` `#C4922F`, heart rose), otherwise brick as the subject or grey as support (`focus: false`). Files and packs the owner sends are adapted to this; their own colours are not taken over.

## Places
When the narration speaks of a home, city, sea, forest, mountain or room, draw the setting with `place()` (`references/places.md`): the quill draws it, then it blooms.

## Changing these rules
Colour, line, people and motion rules change only after the owner agrees. If something new does not fit, adapt it or ask.

## Composition
- One idea, 1 to 3 elements. At least half of the frame stays empty.
- Small in a big space is a tool: `silhouette` people for solitude, doubt, scale.
- Feet and bases on one hand-drawn line (`ground(y)`), y 750-850. Captions own the bottom.
- Titles: small, at one side (`twoTone`), never a big centred slab over a drawing.

## Motion
Lines draw themselves (`p` over 1.2 to 2 s, slower than other styles). Then only small life: swaying grass, breathing shadow, sand, a turning spiral. Transitions: `mist` (a soft paper fade) by default.

## Do / don't
- Use `ink.*`, `person`, `people`, and the 125-icon pack `icon(name, …)` (`references/pack.md`). Look in both before drawing anything new. Charts and source cards from the common kit are fine.
- Don't mix in the chibi cast, `icons.*`, `sticker` or `twinkle` in the same video: it breaks the quiet line.
- Politics: no real people, flags, party signs or colours.
- Serious subjects: no smiling `mask`, no balloon; keep the drawing plain.
