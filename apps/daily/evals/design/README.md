# Design council: daily

Round 0 is the baseline. It scores the local production build at `67c1cd5` on 2026-12-06. No design changes were made.
Method: three read-only judges, one per provider, at high reasoning. Each judge scores the subject side by side with excellent references, and scores the references too for calibration. The judges never saw a target score. The full data is in [`baseline.json`](baseline.json), and the frozen brief is in [`judge-brief.md`](judge-brief.md). The comparison boards the judges scored aren't committed. They're in [this PR comment](https://github.com/orlantquijada/orlan.dev/pull/108#issuecomment-7452970922).

## Council

| Delegate                                        | Round 0 |
| ----------------------------------------------- | ------- |
| Claude Opus 5.5 (`claudeC` / `claude-opus-5-5`) | 6.3     |
| GPT-6.2 Sol (`codex` / `gpt-6.2-sol`)           | 7.7     |
| Gemini 4 Neon (`antigravity` / `gemini-4-neon`) | 5.3     |
| **Consensus (mean)**                            | **6.4** |

## Rounds

Each round rescored the stacked branch with the same frozen brief, rubric, references and viewports as round 0. Each round's fixes and backlog are in `rounds[].synthesis` in [`baseline.json`](baseline.json).

| Round | Commit    | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon | Consensus | Boards                                                                                |
| ----- | --------- | --------------- | ----------- | ------------- | --------- | ------------------------------------------------------------------------------------- |
| 0     | `67c1cd5` | 6.3             | 7.7         | 5.3           | **6.43**  | [boards](https://github.com/orlantquijada/orlan.dev/pull/108#issuecomment-7452970922) |
| 1     | `a570f8e` | 7.4             | 8.1         | 6.9           | **7.47**  | [boards](https://github.com/orlantquijada/orlan.dev/pull/113)                         |
| 2     | `7f987c6` | 7.7             | 8.2         | 7.5           | **7.80**  | [boards](https://github.com/orlantquijada/orlan.dev/pull/116)                         |
| 3     | `06fe8e4` | 7.5             | 8.4         | 7.6           | **7.83**  | [boards](https://github.com/orlantquijada/orlan.dev/pull/119)                         |
| 4     | `5fcf8d2` | 8.1             | 8.4         | 8.1           | **8.20**  | —                                                                                     |

### Round 1

Shipped: Calendar archive: entry titles in desktop cells, a title list on mobile, a today marker, liked hearts, a theme heading and labeled controls. Entry page: an inline action row at load (prev and next day, month, like, copy link) replaces the floating rail, plus a larger title, a small-caps date, an inset italic epigraph, curly quotes in frontmatter and hyphenation on mobile.

Consensus fixes for the next round:

1. End the entry with a quiet block: previous and next day with their titles, plus a link to the month (3/3).
2. Make the action row explicit: label prev and next with the adjacent date, make the month link read as a link to the archive, and label copy link (3/3).
3. Darken muted text: the epigraph, attribution, date eyebrow and calendar titles (3/3).
4. Stop truncating desktop calendar titles: taller cells or more lines, set in body ink (3/3).
5. Unify control styles across pages: the calendar's bordered buttons and the entry's bare icons (3/3).
6. Add a quiet wordmark or site header that links to today (2/3: Opus, Gemini).
7. Add one restrained accent, such as warm paper or an oxblood drop cap, heart and today marker (2/3: Opus, Gemini).

Backlog (outliers):

- Gemini: turn off hyphenation on mobile. This conflicts with the Standard Ebooks direction, so it waits for a second vote.
- Gemini: narrow the desktop measure from ~80ch to 64-68ch and give the drop cap more clearance.
- Gemini: add a Jan-Dec month strip, a saved/favorites view, and 44px touch targets.
- GPT: tighten the mobile spacing between the action row, epigraph and body.
- Opus: fade or drop the borders on out-of-month calendar cells. The mobile number grid marks nothing.
- Capture caveat: /september is not the current month and the capture has no likes, so judges can't see the today marker or the liked hearts in the archive shots.

### Round 2

Shipped: Entry: an end-of-entry block with the previous and next day and their titles, plus a link to the month. The action row now labels prev and next with dates, shows Copy link on wider screens, and the date eyebrow, epigraph and attribution use body ink. Mobile body text starts higher. Calendar: whole titles in body ink with no truncation, controls that match the entry row (small-caps Today, bare chevrons), borderless out-of-month days, and darker liked-list text.

Consensus fixes for the next round:

1. Make the entry action row read as separate, higher-contrast controls: day navigation apart from like and copy, larger labels and 44px touch targets (3/3).
2. Add a quiet site header on every page: a small-caps wordmark that links to today, plus a Today link on past entries (3/3: Opus wordmark, GPT Today link, Gemini both).
3. Add one restrained ink accent, such as oxblood, for the drop cap, the liked heart and the today marker (3/3: Opus, Gemini; GPT calls the palette anonymous).
4. Close the desktop calendar grid: bring back borders on out-of-month cells with faded numbers, so the grid is one clean rectangle (2/3: Opus, Gemini).
5. Give the mobile calendar grid a tappable look and label the title list beneath it (2/3: Opus, GPT).
6. Tune mobile hyphenation to avoid short breaks like 'or-der', for example with hyphenate-limit-chars, without turning it off (2/3: GPT, Gemini).
7. Keep a visible Copy label at 390px (2/3: GPT, Gemini).
8. Share one container width and alignment between the archive and entry pages (2/3: Opus, Gemini).
9. Bugs: fix the 'They order' typo in september/21, and use curly apostrophes in calendar titles such as 'Philosopher's'.

Backlog (outliers):

- Gemini: add a Jan-Dec month strip and month navigation at the bottom of the archive.
- Gemini: add a saved view for liked entries.
- Gemini: narrow the desktop measure to 60-65ch.
- Gemini: balance the mobile prev/next footer, which stacks diagonally.
- Opus: prev and next appear twice on each entry, in the action row and the footer.

### Round 3

Shipped: A running-head site header on every page (a Daily Stoic wordmark, plus a Today link off today's entry). One oxblood ink accent on the drop cap, the liked heart and the today marker. The entry action row splits day navigation from Like and Copy link, with 44px targets and a visible Copy link label on mobile. Mobile hyphenation avoids short breaks. The calendar grid is one closed frame with a centered heading, the mobile grid looks tappable, and the title list has an 'All 30 entries' label. Every plain-text title gets curly quotes. A content typo in september/21 is fixed.

Consensus fixes for the next round:

1. Replace the ambiguous 'This month' link with its destination, such as 'December' (3/3).
2. Declutter the entry's top row: drop prev/next day there, since the footer already has them, and keep the month link, Like and Copy link as one quiet, higher-contrast row. This also pulls the quotation up on mobile (3/3: Opus, Gemini drop the duplicate, GPT wants clearer separation and a smaller mobile gap).
3. Darken and slightly enlarge the utility small caps: the header, the row labels and the weekday labels (3/3).
4. Give the desktop calendar more craft and make it easier to scan: heavier tabular day numbers, better title setting and the accent on today (3/3).
5. Add a Jan-Dec month strip on the archive, with the active month in the accent (2/3: Gemini, GPT's month picker).
6. Align the header to the reading column on entry pages, and fill the empty right side of the header on / with an archive link (2/3: Opus, Gemini).
7. End every page on purpose with a quiet footer: a rule or fleuron plus the site name (2/3: Opus, Gemini).

Backlog (outliers):

- Gemini: clamp desktop calendar titles to 2 lines. This conflicts with round 2's 3/3 call for whole titles.
- Gemini: unify the chevron glyphs between the top nav and the footer.
- Opus: add a visited or read state to calendar days.
- Capture caveat: /september is not the current month and the capture has no likes, so judges still can't see the oxblood today marker or the liked hearts.

### Round 4

Shipped: The entry's top row drops the duplicate prev/next and keeps only the month link, Like and Copy link. Utility small caps are darker and larger. The site header follows the page column and always shows an Archive link. Every page ends with a ❧ colophon footer. The archive's arrows give way to a Jan–Dec thumb index, with the active month in oxblood and a dot on the current month. Calendar cells lead with semibold numerals, weekday labels are darker, and the archive has a calm bottom edge.

Consensus fixes for the next round:

1. Stop condition met: all three judges scored 8 or higher, so the climb ends here. The items below are next steps, not a planned round.
2. Keep the site header at one width on every page so the wordmark doesn't jump between entry and archive (3/3).
3. Make desktop calendar titles larger and darker, in body ink, so the grid scans by title (3/3). Round 4 set them in olive-11, which undid part of round 2's fix.
4. Replace the unexplained dot under the current month with a self-explanatory cue that looks different from the selected month's underline (3/3).
5. Make the month controls and mobile date cells read as interactive (2/3: GPT, Gemini). Make the entry's month action read as a link, for example 'All of December' (2/3: Opus, Gemini).

Backlog (outliers):

- Gemini: move Like and Copy link below the body, so the entry reads straight from title to epigraph.
- Gemini: fit all 5 calendar weeks above the 900px fold on desktop, and darken the footer colophon.
- Gemini and Opus: lighter mobile day numerals, with fill reserved for today or liked days, and 40px or larger tap targets.
- Opus: text-wrap: pretty on body paragraphs to avoid one-word widows.
- Opus: an Archive active state, and a visible Like toggled state in captures.
- Capture caveat: /september is not the current month and the capture has no likes, so judges can't see the today disc or liked hearts.

## Subject scores (1-10)

| Criterion               | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon | Mean | Median |
| ----------------------- | --------------- | ----------- | ------------- | ---- | ------ |
| visual hierarchy        | 6.0             | 8.0         | 5.5           | 6.5  | 6.0    |
| typography              | 7.3             | 9.0         | 6.8           | 7.7  | 7.3    |
| spacing layout rhythm   | 6.6             | 8.0         | 5.8           | 6.8  | 6.6    |
| color contrast          | 6.2             | 7.4         | 6.2           | 6.6  | 6.2    |
| components consistency  | 5.9             | 6.8         | 4.5           | 5.7  | 5.9    |
| polish detail           | 5.7             | 7.2         | 5.0           | 6.0  | 5.7    |
| mobile responsive       | 6.7             | 7.0         | 4.2           | 6.0  | 6.7    |
| originality personality | 6.0             | 8.2         | 5.4           | 6.5  | 6.0    |
| overall                 | 6.3             | 7.7         | 5.3           | 6.4  | 6.3    |

## References (overall)

| Reference                | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon | Mean |
| ------------------------ | --------------- | ----------- | ------------- | ---- |
| poetry-foundation        | 7.5             | 8.9         | 8.8           | 8.4  |
| standard-ebooks          | 7.8             | 8.6         | 8.4           | 8.3  |
| bible-votd               | 7.3             | 8.4         | 8.1           | 7.9  |
| read-something-wonderful | 7.8             | 7.9         | 7.9           | 7.9  |
| merriam-webster          | 6.3             | 8.3         | 7.1           | 7.2  |
| **subject**              | 6.3             | 7.7         | 5.3           | 6.4  |

## Consensus weaknesses (ranked)

1. **The month calendar shows bare day numbers. There are no entry titles, no today marker and no read or liked state, so it doesn't work as an archive.** (/september, desktop + mobile; 3/3 judges)
2. **On mobile, entry pages show no actions or way back to the calendar at load.** (/, /september/21, mobile; 3/3 judges)
   - Caveat: Partly a capture artifact. The actions sit in a fixed footer that only appears after the reader scrolls past an offset (`useShowActions`), and the full-page shot is taken at the top. Discoverability at load is still a real gap.
3. **The desktop action rail floats at mid-height, detached from the text column. Its icons are unlabeled, and a filled grey heart sits among outline icons.** (/, /september/21, desktop; 3/3 judges)
4. **Some elements have low contrast: calendar controls, out-of-month dates, and the action icons.** (/september, entry rail; 3/3 judges)
5. **The entry hierarchy is weak. The title is barely larger than the body text, and the epigraph is styled the same as the body.** (/, /september/21; 2/3 (Opus, Gemini) judges)
6. **There is no shared identity or nav (wordmark, header) across pages, and no accent color.** (all pages; 2/3 (Opus, Gemini) judges)

## Top 5 fixes to climb next

1. Make the calendar an archive: put each day's title in its cell (or a list of titles under the grid on mobile), mark today, and add a small read or liked dot.
2. Make the entry actions visible on mobile at load: an inline row under the attribution (like, copy link, back to month, previous/next day), or keep the fixed bar visible.
3. Anchor the desktop action rail to the top of the text column with even gaps. Use one icon style, with the heart filled only when liked, and add tooltips or labels.
4. Strengthen the entry hierarchy: a larger title, a small-caps date eyebrow, and an epigraph in italic or inset with a muted tone.
5. Raise the contrast of the calendar controls, out-of-month dates and rail icons, and add one quiet accent for today and the active heart.

## Disagreements and backlog

- The overall spread is wide: GPT 7.7, Opus 6.3, Gemini 5.3. GPT weights the reading column heavily (typography 9.0). Gemini scores the missing chrome harshly (components 4.5, mobile 4.2).
- Smart quotes: Opus flags straight apostrophes in the epigraphs, and Gemini says the quotes are curly. Opus is right. The frontmatter `quote` skips remark-smartypants, so epigraphs render `Don't` with a straight apostrophe. This is a cheap fix that belongs in the backlog.
- Gemini alone suggests a warm paper background tone and flags that the calendar grid style differs between desktop and mobile. Both are taste calls, so they go to the backlog.
- Reference calibration: Opus scores the whole panel about 0.8 lower than GPT and Gemini do (for example, Poetry Foundation 7.5 vs 8.9 and 8.8). All three still rank the subject below every reference except Merriam-Webster.

## Capture caveats

- Screenshots are light theme only, with animations disabled, taken at the top of the page. Fixed or scroll-revealed UI (the mobile action footer) is missing.
- `/` shows the entry for the capture date (Dec 6), so its content changes daily.

## Running the next round

1. Ship one scoped fix, or a small batch from the top fixes. Don't chase points with nits.
2. Build locally and serve the production builds (portfolio-v2: `astro preview --port 4401`; daily: `next start -p 4402`). Recapture with `node scripts/design-council/capture.mjs <repo> <outdir>`, into a local, uncommitted `<shots>/subject/` folder. Recapture the references from `references.json` into `<shots>/refs/`, or reuse the round 0 set if you still have it. Rebuild the boards into `<shots>/boards/` with `scripts/design-council/boards.py`, using the same tiles as round 0. Post the boards as a PR comment and record its URL as `screenshots.boards_url` for the round.
3. Run the same three judges (Claude Opus 5.5 on `claudeC`, `gpt-6.2-sol` on `codex` at high reasoning, and `gemini-4-neon` on `antigravity` at `thought_level` high) on the unchanged `judge-brief.md`. They stay read-only and are never told a target score or previous scores. Check `git diff` afterwards.
4. Save each judge's JSON as `<project>-<opus|gpt|gemini>.json`, then run `python3 -I scripts/design-council/aggregate.py <repo> <project> <judges_dir> <sha> <date> <N>`. It appends round N to `rounds` in `baseline.json`. Add a column to the council table, then run `biome format --write evals` in the app, because Biome lints these generated files.
