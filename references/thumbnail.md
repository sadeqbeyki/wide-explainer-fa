# The YouTube thumbnail

The thumbnail is drawn by the kit, apart from the video, in the chosen style's fonts and colours: the **picture comes from an image model and has no text; the title, the label and the logo are added by the kit**. (A model cannot be trusted with Persian letters and numbers: it breaks and mirrors them, and the style's font is lost.)

## Steps
1. `node scripts/wide.mjs thumb-prompt <project> --subject "..."` prints a prompt for the image model (palette of the style, empty top and bottom-right, NO text). Save the result as `<project>/assets/thumb-art.png`.
2. Edit `<project>/thumb.json`: `art`, `focus` (which part stays when the picture is cropped to 16:9), the `title` pieces, the `label`, `titleAt`, `titleDy` / `labelDy` (nudge in px to keep text off the face).
3. `node scripts/wide.mjs thumbnail <project>` writes `renders/thumbnail.png`, `thumbnail.jpg` (under 2 MB) and `thumbnail-small.png`.
4. **Look at `thumbnail-small.png`** (200 px wide, how a phone shows it): the title must be readable and nothing important behind the label or under the bottom-right corner (YouTube's duration badge).

## Layout "side" (optional)
`"layout": "side"` in `thumb.json`: the picture stands in a 4:5 box on the LEFT and the title pieces are stacked on the RIGHT (one per line, the first on top), label under them, logo top right. `"artStyle": "frame"` (rounded frame, accent edge; default) or `"mist"` (soft edges); `focus` chooses the part of a landscape picture that stays. Set it before `thumb-prompt`: the prompt then asks for a 4:5 picture.

## Rules
- **Title in two colours, read right to left:** the pieces are written in READING order and the first one stands at the RIGHT (`[{"t": "۱۵۸ نشانه‌ی", "col": "fog"}, {"t": "دروغ", "col": "amber"}]`); the accent goes on the word that carries the promise. Colours are style tokens (`fog`, `amber`, `aqua`, `rose`) or a hex.
- Few words: about 3 to 5. The label is one short sentence on a cream label with dark text; only the accent and the logo carry colour.
- **Faces:** the person's own face may be in the picture; never a real, identifiable other person. In the prompt, describe other figures as imaginary types (e.g. «an elderly psychotherapist»).
- Keep the title and the label away from the characters' heads (`titleDy` / `labelDy`).
- The logo is the channel name (from `script.json` → `brand`) or `"logo": {"image": "assets/logo.png"}` at the bottom left.
- Do not use `capture.mjs thumb` for this: it takes a frame of the video together with that shot's own text.
