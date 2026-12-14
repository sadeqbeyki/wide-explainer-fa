# Length flex (known-issues row 32)

The word budget (`scripts/budget.py`) is hard by default. The channel owner allows ONE exception: **a flex of a few extra minutes above the top of the target, when cutting would make the video worse than a slightly longer one.** The reason: a series must not grow into one more part just to fit a clock.

## When the flex may be asked for
Only when cutting would remove something that is BOTH: (1) backed by a source that was opened and read (it would pass `sources.py check`), and (2) needed by the story (a step of the argument) or by the ending. Never to keep: a decoration, a repeated point, a figure from a source that was not verified, a claim bigger than the evidence.

## How (always in this order)
1. **Audit first.** List what the base budget forces out, one line each: what it is, its source and status (verified / paywall-manual / not verified), which step of the story it carries, what the viewer loses without it.
2. **Cut or compress first** whatever fails the test above. Only what is left is a candidate for the flex.
3. **Ask the person** with a number: «+N minutes (≈ W words) buys: …». The default ceiling is **+3 minutes**; the person can change it. Nothing is assumed: no approval, no flex.
4. Run `budget.py <proj> --minutes A-B --flex N`; the tool reports base and flex separately and warns past the flex. Count after each chapter.
5. **Quality gate for the flex video** (all must hold, else cut again): every figure has its source named aloud and passes `sources.py check`; each chapter moves the story one step (claim → evidence → recap → next question); the hook and the ending hold the viewer (the ending closes the question or leaves one open on purpose); no filler sentence was added only to use the room.
6. Say the final length to the person and write the decision (flex granted, how much, what it kept) in the project notes.

The flex never replaces the base budget as the plan: write to the base budget first, use the flex only for what the audit shows.
