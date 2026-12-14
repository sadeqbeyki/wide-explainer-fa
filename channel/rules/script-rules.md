# Script rules (default pack: read before writing any line)

These rules make an explainer natural to hear and checkable. They are *context-dependent*: apply each where it fits the sentence, not as a blanket find-and-replace. Add the channel's own rules below as they appear.

1. **Natural Persian, not translated English.** Write how a clear speaker talks. If a sentence reads like English with Persian words, rewrite it from the meaning. The person edits scripts by hand to show what they mean: when they change a line, learn the *kind* of change (and where it fits), and say what you learned in one line.
2. **Introduce before referring.** Before a table, a study, a number or a name is used, the narration says what it is, who made it, when, and compared to what. Example order: what a *meta-analysis* is → who ran this one and when → what they compared → only then the figure.
3. **Name the source aloud, in the sentence.** Every statistic carries its source in the spoken line (not only on screen). A sourceCard appears while it is named. A script where the source is missing or unclear is rejected.
4. **Verify before writing, enforced by the gate.** Every figure comes from a source that was opened and read (original paper, official page). It is recorded in `sources.json` (link, exact quote with the figure, who, year, what kind of source, how the narrator says its name), each line that states a figure lists `"src": [...]`, and `scripts/sources.py check` must pass: the figure is in the quote, the link was opened and the quote found (or confirmed by hand for PDFs/paywalls), the source is **named aloud in that line or the one before**, and its kind («فراتحلیل»، «نظرسنجی»...) is said no later than its first use. `words.py --audio` refuses to process a recording until the gate passes.
5. **Spoken-friendly numbers and short breaths.** One idea per sentence; a number the listener can hold; read each line aloud in your head.
6. **Recap at the end of each chapter** in one sentence; open the next question.

# Delivery checklist (end of the video, never before)
final.mp4 · thumbnail (+2 variants) · 3 titles · description (hook, chapters, sources with links, 3-5 hashtags) · `fa.srt` · pinned-comment idea.
