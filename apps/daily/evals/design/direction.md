# daily — direction vs. references

Subject (apps/daily): a "Daily Stoic" reader. It shows one meditation per calendar day (src/content/<month>/<day>.mdx), and `/` shows today's entry. Each entry has a date ("LLLL do"), a bold title, a quoted passage with author/book/section, then body text with a drop cap. Styling: EB Garamond on a Radix olive palette, a 650px centered column, a 1s mask fade-in, like (heart) and share actions, and `/<month>` month calendars with drag-to-swipe navigation. Each month has a theme ("Meditation On Mortality").

Borrow:

- Reading typography (standard-ebooks text): ~65ch measure, hyphenation on mobile, small caps for book/author, and real typographic quotes. The subject has the font. Check it also has the measure and the hyphens.
- Title block hierarchy (poetry-foundation entry): title, then a small-caps byline, then the text, with one quiet share button aligned to the title. Compare with the subject's date, title, quote, address stack, and its right-aligned attribution.
- Day-as-object (bible-votd): the date sits directly under the heading, and there is one primary CTA. Today's page should make "this is today's" plus prev/next-day obvious without hunting.
- Calendar/archive (merriam-webster calendar): month tabs plus a grid where each day shows its entry title, not just a number. The subject's month grid could preview titles on hover or press, and show the month's theme as a heading.
- Per-entry mood (read-something-wonderful): a list rail of past entries beside one featured reading, and color theming per entry. That could map to per-month accents within the olive scale.
- Actions: bible and poetry-foundation keep share and save small and secondary. Keep the heart and share subordinate to the text.

Avoid:

- merriam-webster's ad and chrome density, and poets.org-style modal walls (dropped as a ref for exactly that).
- Heavy hero imagery (bible's verse images, standard-ebooks' cover painting). For a contemplative text, type is the hero.
- Long or decorative motion. A 1s mask fade on every visit is at the slow end. Refs show content immediately.
- Low-contrast olive-on-olive for secondary text (date, attribution). Check it against the refs' muted grays.
