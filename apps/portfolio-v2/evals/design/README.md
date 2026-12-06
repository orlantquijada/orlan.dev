# Design council: portfolio-v2

Round 0 is the baseline. It scores the local production build at `67c1cd5` on 2026-12-06. No design changes were made.
Method: three read-only judges, one per provider, at high reasoning. Each judge scores the subject side by side with excellent references, and scores the references too for calibration. The judges never saw a target score. The full data is in [`baseline.json`](baseline.json), and the frozen brief is in [`judge-brief.md`](judge-brief.md). The comparison boards the judges scored aren't committed. They're in [this PR comment](https://github.com/orlantquijada/orlan.dev/pull/108#issuecomment-7452970922).

## Council

| Delegate                                        | Round 0 | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Round 6 | Round 7 | Round 8 |
| ----------------------------------------------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Claude Opus 5.5 (`claudeC` / `claude-opus-5-5`) | 6.5     | 6.4     | 6.7     | 6.9     | 7.5     | 7.1     | 7.5     | 7.1     | 7.1     |
| GPT-6.2 Sol (`codex` / `gpt-6.2-sol`)           | 7.4     | 7.8     | 7.6     | 7.6     | 8.0     | 8.0     | 8.0     | 7.9     | 7.9     |
| Gemini 4 Neon (`antigravity` / `gemini-4-neon`) | 6.0     | 6.0     | 6.4     | 7.1     | 7.4     | 7.8     | 7.2     | 7.4     | 7.4     |
| **Consensus (mean)**                            | **6.6** | **6.7** | **6.9** | **7.2** | **7.6** | **7.6** | **7.6** | **7.5** | **7.5** |

<!-- rounds:start -->
## Rounds

Each round after the baseline ships consensus fixes, recaptures the same pages and viewports, and reruns the same three judges on the unchanged brief and references.

| Round                                                         | Commit    | Opus | GPT | Gemini | Consensus | vs baseline |
| ------------------------------------------------------------- | --------- | ---- | --- | ------ | --------- | ----------- |
| 0                                                             | `67c1cd5` | 6.5  | 7.4 | 6.0    | **6.63**  | +0.00       |
| 1 ([PR](https://github.com/orlantquijada/orlan.dev/pull/114)) | `e740fe4` | 6.4  | 7.8 | 6.0    | **6.73**  | +0.10       |
| 2 ([PR](https://github.com/orlantquijada/orlan.dev/pull/117)) | `63a39fb` | 6.7  | 7.6 | 6.4    | **6.90**  | +0.27       |
| 3 ([PR](https://github.com/orlantquijada/orlan.dev/pull/120)) | `b9aaac8` | 6.9  | 7.6 | 7.1    | **7.20**  | +0.57       |
| 4 ([PR](https://github.com/orlantquijada/orlan.dev/pull/123)) | `f86494a` | 7.5  | 8.0 | 7.4    | **7.63**  | +1.00       |
| 5 ([PR](https://github.com/orlantquijada/orlan.dev/pull/123)) | `e545e50` | 7.1  | 8.0 | 7.8    | **7.63**  | +1.00       |
| 6 ([PR](https://github.com/orlantquijada/orlan.dev/pull/123)) | `1260873` | 7.5  | 8.0 | 7.2    | **7.57**  | +0.94       |
| 7 ([PR](https://github.com/orlantquijada/orlan.dev/pull/123)) | `d68130f` | 7.1  | 7.9 | 7.4    | **7.47**  | +0.84       |
| 8 ([PR](https://github.com/orlantquijada/orlan.dev/pull/123)) | `5e26701` | 7.1  | 7.9 | 7.4    | **7.47**  | +0.84       |

| Criterion (mean)        | R0  | R1  | R2  | R3  | R4  | R5  | R6  | R7  | R8  |
| ----------------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| visual hierarchy        | 6.8 | 6.8 | 7.0 | 7.3 | 7.8 | 7.7 | 7.6 | 7.6 | 7.5 |
| typography              | 7.2 | 7.0 | 7.4 | 7.6 | 8.0 | 7.8 | 7.7 | 7.9 | 7.8 |
| spacing layout rhythm   | 6.3 | 6.4 | 6.4 | 7.1 | 7.3 | 7.4 | 7.4 | 7.4 | 7.4 |
| color contrast          | 6.5 | 6.8 | 7.1 | 7.3 | 7.7 | 7.6 | 7.6 | 7.3 | 7.4 |
| components consistency  | 6.7 | 6.7 | 6.9 | 7.3 | 7.8 | 7.8 | 7.6 | 7.6 | 7.9 |
| polish detail           | 6.2 | 6.1 | 6.4 | 6.8 | 7.2 | 7.5 | 7.2 | 7.3 | 7.2 |
| mobile responsive       | 5.9 | 6.5 | 6.9 | 6.9 | 7.4 | 7.2 | 7.5 | 7.4 | 7.2 |
| originality personality | 7.4 | 7.4 | 7.5 | 7.4 | 7.8 | 7.7 | 7.7 | 7.3 | 7.6 |

### Round 1

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/114#issuecomment-7454646957)

Consensus fixes:

- Mobile Side Projects render as a plain stack (no 200vh sticky runway, no dimming).
- Code copy button moved into a header strip; overflowing code lines fade at the edge.
- Contrast: darker --gray11 for descriptions and metadata; light syntax theme is github-light-high-contrast.
- Note cards drop the hatch fill; /notes uses an even grid instead of masonry.
- Note title 'auto-fill vs auto-fit' no longer shows literal backticks.

Notes:

- The background seam all three judges saw is a capture artifact: the wash is a position: fixed, 100vh layer, and Chromium full-page capture paints it only over the first viewport. Real browsers never show it.
- All three judges left the checkout clean (git status empty after each pass).

### Round 2

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/117#issuecomment-7454863341)

Consensus fixes:

- /work showcase images decode before paint, so the tile that captured blank now shows; the white Surface Five swatch gets a hairline.
- Home Side Projects: Daily Stoic no longer hides Money Manager (64px corner overlap); side-project videos fill their frames (no grey strip on mobile).
- Inner page H1s use the hero's italic serif.
- Only note pages show a back link ('← Notes'); /work drops 'Back'.
- Note cards and tag chips get a firmer surface and border in light mode.
- Mobile code wraps under its indent instead of fading (judges disliked it; reverted in round 3).
- 'GitHub' casing is consistent.

Notes:

- The Opus judge failed on claudeC (rate limit) and reran on the claudeAgent provider, same model (claude-opus-5-5, effort high).
- Antigravity reported running gemini-4-neon-high for the Gemini judge (plain Gemini 4 Neon at high thought level, not an Orchestrator variant).
- All three judges left the checkout clean.

### Round 3

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/120#issuecomment-7455050705)

Consensus fixes:

- The background wash scrolls with the page and fades into the page color (no seam). Design call flagged for Orlan.
- Side Projects is an even two-column grid (stacked on mobile, same order) with a name and one-line caption per card; overlap code deleted.
- Code blocks scroll horizontally again with a scroll-driven right-edge fade (the round 2 wrap transformer is gone).
- Desktop header shows Work, Notes and Daily inline; Menu stays for the contact dialog.
- Home section heads use the italic serif; inactive tag pills and social icons have more contrast.
- View Resume and social icons share one row, so Work starts higher.

Notes:

- The Opus judge ran on the claudeAgent provider (same model, effort high) because claudeC was still rate-limited.
- The scroll-driven code fade does not render under reduced motion, which the captures use, so judges saw no scroll cue. Fixed in round 4.
- All three judges left the checkout clean.

### Round 4

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/123#issuecomment-7456305142)

Consensus fixes:

- The code scroll fade is static, so it shows without animation (round 3's scroll-driven fade vanished under reduced motion).
- Header links and Menu merge into one pill that marks the current page.
- /notes lists notes newest first as rows (title, description, date) instead of cards.
- Note tags stay on one row.
- Video and link buttons get a light backdrop that reads on any footage.
- Notes and note pages share one muted subtitle style.

Notes:

- The Opus judge ran on the claudeAgent provider (same model, effort high) because claudeC was rate-limited.
- The GPT judge was first blocked by the Codex usage limit; it ran on codex after the reset, same model and brief. It is the only provider used for GPT.
- Antigravity reported gemini-4-neon-high for the Gemini judge (plain Gemini 4 Neon, high thought level).
- The orchestrator thread hit a Claude usage limit mid-round and resumed on another Claude Code instance; no judge output was lost.
- All three judges left the checkout clean.

### Round 5

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/123#issuecomment-7456306403)

Consensus fixes:

- /work: the Spaceduck phone fans stay inside their cards.
- /work: the gallery splits into labeled Screens and Design system grids with no gaps; color swatches stack as rows on mobile.
- Cleanup (no visual change intended): deleted unreferenced videos and SVGs from public; one shared useCopy hook; Dialog and ContactDetail folded into ContactDialog; unused Chip, Menu and MenuPanel variants dropped; BrowserIconButton inlined into BrowserBox; one shared card surface class; unused icons, CSS tokens, exports and the duck sprite with a background removed.

Notes:

- Built in an isolated worktree while round 4 was judged, then cherry-picked onto the round 4 log commit unchanged (src/public/tests identical to the judged tree).
- The orchestrator hit a Claude usage limit mid-round and resumed on another Claude Code instance (claudeC). The Opus judge ran on claudeC; GPT on codex; Gemini on antigravity (reported gemini-4-neon-high).
- Opus scored every reference 0.3-1.4 lower than in round 4, so part of its subject drop (7.5 to 7.1) is calibration drift.
- All three judges left the checkout clean.

### Round 6

Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/123#issuecomment-7460405496)

Consensus fixes:

- /notes tag chips wrap onto rows at every width; tighter gap to the list on mobile.
- Note dates sit under the title on phones.
- Long code lines wrap on phones with a hanging indent (judges rejected this; reverted in round 7).
- Tighter mobile spacing, so the Work heading and the top of Spaceduck show in the first 844px screen.
- Header menu reads 'Contact' on desktop and drops its duplicate Work/Notes links; mobile keeps 'Menu'.
- /work Screens stack on phones; phone shots share equal 3:4 tiles.
- Bio video chips are slimmer, so the paragraph keeps even 24px leading.

Maintenance pass (`1260873`, 24 files changed, 291 insertions(+), 551 deletions(-)):

- Chip folded into NoteTagsList; unused @radix-ui/react-slot dependency removed.
- LightboxDialog folded into ImageLightbox; one step() drives keys and buttons.
- buttonStyles applies twMerge itself (5 callers repeated it); motionSafe/withAnimations merged.
- SpriteSheet folded into DuckSprite; NotesList renders one sorted list.
- One-off cva helpers replaced by class strings; heading.styles.ts deleted.
- Unused Inter .woff fonts and dead props/branches removed.
- Verification: lint, typecheck, build and 11 Playwright tests pass; pixel diff of all 8 captures before vs after the pass: 0 differing files.

Notes:

- Round 6 was judged on 1260873, i.e. after the maintenance pass, so the pass is covered by these scores.
- First round 6 attempt failed during a network outage: Opus (claudeC) sent nothing for 10 min and the Codex app-server did not start. The Gemini run from that attempt completed validly on the same captures and is the one recorded; its rerun was cancelled unscored so no score was chosen between two runs.
- Rerun: Opus on claudeC, GPT on codex (no fallback needed). Opus returned 'overall' inside 'scores'; it was moved to the subject level unchanged.
- Judges disagree on two round 6 changes: GPT asked for wrapped mobile code and dates under titles; Gemini (and Opus for code) marked both down.
- All judges left the checkout clean.

### Round 7

Consensus fixes:

- Code blocks scroll sideways at all widths again (hanging-indent wrap and its Shiki transformer deleted); smaller mobile gutter and padding; static right-edge fade mask when a line overflows.
- Note titles and dates share one line at every width; on phones the description spans the full row.
- Tighter gap between the /notes filters and the list.
- Calendar icon beside note dates (unused clock icon deleted).
- /work Screens sit straight on the card (no tile shadow around the image's glow margin); phone tiles crop to the same window around the device.

Notes:

- Skipped: the Design system icon tile is a raster image (showcase/icons.webp), so its contrast needs a new asset. The footer already sits at the viewport bottom on short pages; the 'floating' look is its own 96px bottom padding.
- Opus on claudeC, GPT on codex, Gemini on antigravity (reported gemini-4-neon-high). All judges left the checkout clean.
- Plateau: rounds 5-7 moved 0.00, -0.06 and -0.10. The judge-driven climb stops here; remaining consensus asks need new assets or Orlan's copy.

### Round 8

Consensus fixes:

- Owner ask, not a judge fix: /work gets a Watch demos button and a gallery lightbox that plays videos. The backdrop and shell fade and blur in, only the media scales (0.97 to 1), the counter rolls vertically, and Esc, arrow keys, a focus trap and focus return all work.
- Owner ask: the header nav pill glides between pages with a view transition, and the selected /notes tag glides with a Motion layoutId spring. Both respect reduced motion.
- Owner ask: /notes gets a List | Grid (masonry) toggle. List is the default; the choice persists in localStorage, and an inline head script sets data-notes-view before paint, so the layout never flashes.

Notes:

- Round 8 ships only Orlan's three owner asks. The judges saw the same frozen brief and were not told about the asks.
- Captures run with reduced motion, so the judges see the toggle and the Watch demos button but none of the motion.
- Opus on claudeC, GPT on codex, Gemini on antigravity (reported gemini-4-neon-high). All judges left the checkout clean.
- Stop: consensus 7.47 equals round 7. Rounds 5-8 moved 0.00, -0.06, -0.10 and 0.00, and the remaining consensus asks need Orlan's copy or new assets.

### Backlog (non-consensus or human-only)

- /work: drop the outer card around Spaceduck and give the project its own header, so 'Work' and 'Spaceduck' stop competing (Opus, Gemini; the next code-only candidate).
- Replace or tone down the pastel wash with flat near-white (Opus only; GPT and Gemini credit the wash as personality).
- Add prose context to note pages like /notes/choice (Opus; needs Orlan's copy).
- /work case-study captions: problem, role, outcome (all judges; needs Orlan's copy).
- Re-capture the Daily Stoic video without the browser URL tooltip, and frame Money Manager in phone chrome (Gemini; needs new assets).
- Tone down the cyan/violet glow on the Spaceduck device shots (Gemini; baked into the assets).
- Footer: drop the '● •' glyphs and 'Open Sourced!' copy, use X instead of Twitter (Opus).
- Move earlier-career bio paragraphs below Spaceduck on mobile (GPT; copy order is Orlan's call).
- Side Projects: replace the macOS browser frame around the iOS Money Manager capture with phone framing and drop the duplicated titlebar names (Gemini; needs new assets).
- /work: remove the stray 11/23/21 badges and neon glows baked into the Spaceduck screens (Gemini; asset change).
- Add previous/next note links on note pages (Gemini).
- Reconcile hero social links (GitHub, LinkedIn, Email) with footer links (Twitter, GitHub) (Gemini; Orlan's call).
- /work Design system icon tile: re-export icons.webp with lighter strokes (Gemini, Opus; asset).
- Unify page canvas colour between / and /work vs /notes (Gemini only; not verified).
- Pick a Money Manager poster frame that doesn't cut through a form row (GPT; asset).
- Raise the selected fill and label contrast of the List | Grid switch (GPT).
- Taller /notes tag pills on mobile, about 36px touch height (Gemini).
- Mobile code: wrap vs scroll has no stable consensus. GPT and Gemini have each flipped between rounds; round 7 went back to scroll after all three marked the wrap down.

<!-- rounds:end -->

## Round 0 subject scores (1-10)

| Criterion               | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon | Mean | Median |
| ----------------------- | --------------- | ----------- | ------------- | ---- | ------ |
| visual hierarchy        | 6.4             | 7.6         | 6.5           | 6.8  | 6.5    |
| typography              | 6.7             | 8.1         | 6.8           | 7.2  | 6.8    |
| spacing layout rhythm   | 6.3             | 6.8         | 5.8           | 6.3  | 6.3    |
| color contrast          | 6.2             | 6.9         | 6.3           | 6.5  | 6.3    |
| components consistency  | 6.6             | 7.6         | 5.9           | 6.7  | 6.6    |
| polish detail           | 6.4             | 7.0         | 5.2           | 6.2  | 6.4    |
| mobile responsive       | 5.8             | 6.7         | 5.3           | 5.9  | 5.8    |
| originality personality | 6.9             | 8.4         | 7.0           | 7.4  | 7.0    |
| overall                 | 6.5             | 7.4         | 6.0           | 6.6  | 6.5    |

## References (overall)

| Reference    | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon | Mean |
| ------------ | --------------- | ----------- | ------------- | ---- |
| jakub        | 8.6             | 9.0         | 9.4           | 9.0  |
| rauno        | 8.8             | 9.0         | 9.0           | 8.9  |
| emilkowalski | 8.3             | 8.8         | 9.3           | 8.8  |
| leerob       | 8.3             | 8.8         | 9.1           | 8.7  |
| paco         | 8.0             | 8.4         | 9.0           | 8.5  |
| delba        | 7.9             | 8.5         | 8.4           | 8.3  |
| **subject**  | 6.5             | 7.4         | 6.0           | 6.6  |

## Consensus weaknesses (ranked)

1. **The Side Projects block on mobile home reads as broken. The Money Manager mock is dimmed, and a gap of about 400-500px follows it before Notes.** (/, mobile; 3/3 judges)
   - Caveat: Partly a capture artifact. The section is a `h-[200vh]` sticky stack where an `inView` scroll animation dims and undims the cards. A still full-page shot shows the mid-animation state and the scroll runway as empty space. All three judges still read it as a defect, so a still or no-JS view of this section needs a static fallback.
2. **In the code block, the copy button covers the first line of code, and long lines clip with no scroll cue.** (/notes/choice, mobile; 3/3 judges)
3. **Secondary text has low contrast on the pastel gradient: inactive filter chips, note descriptions, metadata and code line numbers.** (/notes, home Notes grid, /notes/choice; 3/3 judges)
4. **Some note cards have a diagonal hatch fill with no explained meaning, and the masonry columns end ragged.** (/notes; 3/3 judges)
5. **The type voice is split. The home hero and wordmark are serif, but the H1s on /work, /notes and note pages are plain sans, and the section labels are tiny grey text.** (all inner pages; 2/3 (Opus, Gemini); GPT flags compressed small type levels judges)
6. **On the desktop home page, no work shows above the fold, and the strongest action styling goes to View Resume.** (/, desktop; 2/3 (GPT, Opus) judges)
7. **On a 1440px desktop, a Menu button hides just 3 links (Work, Notes, Daily).** (all pages, desktop; 2/3 (Opus, Gemini) judges)

## Top 5 fixes to climb next

1. Home Side Projects: below `md`, render a plain static stack with no sticky overlap and no dimming. End the section at its content and use the standard section gap before Notes.
2. Code block: move the copy button into a header strip (or reserve right padding), and add an overflow fade or scroll cue on mobile.
3. Contrast pass on the gradient: darken inactive chips, card descriptions, metadata and faint syntax colors to at least 4.5:1. Drop the hatch fill, or tie it to a labeled note type.
4. Unify headings: set the /work, /notes and note-page H1s in the hero serif, and give the section labels more weight.
5. Desktop header: show Work, Notes and Daily inline instead of behind Menu, and tighten the intro spacing so the first project peeks above the 900px fold.

## Disagreements and backlog

- The overall spread: GPT 7.4, Opus 6.5, Gemini 6.0. GPT rates personality (8.4) and typography (8.1) much higher.
- Reference calibration: Gemini scores the panel highest (8.4-9.4, Jakub 9.4) and Opus lowest (7.9-8.8). All three rank the subject below every reference.
- Gemini only, verified: the note title '`auto-fill` vs `auto-fit`' renders its literal backticks in the card `<h2>` and the page `<title>`. This is a cheap fix for the backlog.
- Gemini only, verified by eye: the Daily Stoic poster (`/posters/stoic-demo.webp`) has a browser hover-URL tooltip baked in, and the iOS Money Manager capture sits in macOS window chrome. Both go to the backlog.
- Gemini only, not reproduced: a 'hard horizontal gradient seam'. A pixel scan of the home and notes captures found no step in the background. Recheck in round 1.
- Gemini only: /notes/choice has no back link while /work has one, and the footer's social link set and 'GitHub' casing are inconsistent. Opus only: the footer glyphs read as stray marks, and the /work bento has an empty cell. These go to the backlog.

## Capture caveats

- Screenshots are light theme only. Dark theme wasn't judged.
- Animations were disabled and shots taken at the top of the page. Scroll-driven sections (Side Projects on mobile) and hover video previews aren't represented faithfully.

## Dark-mode baseline (not part of the light climb)

One judging pass of the dark theme at `aa2a900`, logged in `dark.json`. Same judges, rubric, viewports and references; the subject was captured with `prefers-color-scheme: dark`. References use their own dark theme where they have one. rauno.me (home), emilkowal.ski and delba.dev have none, so they appear in light. Boards: [PR comment](https://github.com/orlantquijada/orlan.dev/pull/123#issuecomment-7461477880).

| Judge                | Dark (`aa2a900`) | Light (`5e26701`, round 8) |
| -------------------- | ---------------- | -------------------------- |
| Claude Opus 5.5      | 7.4              | 7.1                        |
| GPT-6.2 Sol          | 8.2              | 7.9                        |
| Gemini 4 Neon        | 7.3              | 7.4                        |
| **Consensus (mean)** | **7.63**         | 7.47                       |

Dark-specific issues, ranked:

1. Bright white Daily Stoic footage glares on the dark page, and its white expand chip almost disappears on it.
2. Secondary text and controls are too dim on near-black: inactive nav, unselected tags, dates, descriptions, the back link, View project, and the list/grid icons.
3. Side-project play and expand buttons are large white circles over the footage.
4. The white active "all" tag pill outshines the /notes heading.
5. The Design system icon tile and Neutral 0 label are hard to read (raster asset).
6. Cyan and violet glows on the Spaceduck screens clash with the warm charcoal (baked into the assets).

## Running the next round

1. Ship one scoped fix, or a small batch from the top fixes. Don't chase points with nits.
2. Build locally and serve the production builds (portfolio-v2: `astro preview --port 4401`; daily: `next start -p 4402`). Recapture with `node scripts/design-council/capture.mjs <repo> <outdir>`, into a local, uncommitted `<shots>/subject/` folder. Recapture the references from `references.json` into `<shots>/refs/`, or reuse the round 0 set if you still have it. Rebuild the boards into `<shots>/boards/` with `scripts/design-council/boards.py`, using the same tiles as round 0. Post the boards as a PR comment and record its URL as `screenshots.boards_url` for the round.
3. Run the same three judges (Claude Opus 5.5 on `claudeC`, `gpt-6.2-sol` on `codex` at high reasoning, and `gemini-4-neon` on `antigravity` at `thought_level` high) on the unchanged `judge-brief.md`. They stay read-only and are never told a target score or previous scores. Check `git diff` afterwards.
4. Save each judge's JSON as `<project>-<opus|gpt|gemini>.json`, then run `python3 -I scripts/design-council/aggregate.py <repo> <project> <judges_dir> <sha> <date> <N>`. It appends round N to `rounds` in `baseline.json`. Add a column to the council table, then run `biome format --write evals` in the app, because Biome lints these generated files.
