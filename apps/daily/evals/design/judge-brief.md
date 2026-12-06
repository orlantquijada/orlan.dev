# Design council judge brief: daily, round 0 (frozen)

You are one of three independent design judges. Judge the visual and UX design quality of the SUBJECT against a panel of excellent REFERENCE products. Score the references too, on the same scale, so scores are calibrated against each other.

You are READ-ONLY. Do not create, edit, move or delete any file. Do not run git commands that change anything. Do not install anything. Do not start servers or browse the web. Only view the files listed below. Your output is your final message, nothing else.

## Subject
A 'daily stoic' reading app (Next.js): one short meditation per calendar day. `/` shows today's entry; `/<month>` is a month calendar/archive; `/<month>/<day>` is a single entry. Pages captured: `/` (today, Dec 6), `/september`, `/september/21`.

## Files (absolute paths). Open and look at every one.
Comparison boards. Each board puts above-the-fold crops of SUBJECT tiles (dark label bar) next to REF tiles (grey label bar), at the same viewport:
- /Users/orlanquijada/.t3/worktrees/portfolio/chore-portfolio-v2-deps-82aab98391571323/apps/daily/evals/design/screenshots/boards/*.webp (desktop 1440x900 and mobile 390x844)

Subject full-page screenshots (light theme, production build, animations disabled):
- /Users/orlanquijada/.t3/worktrees/portfolio/chore-portfolio-v2-deps-82aab98391571323/apps/daily/evals/design/screenshots/subject/*.webp

Reference screenshots (viewport crops, plus `-full` full-page versions):
- /Users/orlanquijada/.t3/worktrees/portfolio/chore-portfolio-v2-deps-82aab98391571323/apps/daily/evals/design/screenshots/refs/*.webp
- References: Bible App verse of the day, Poetry Foundation poem of the day, Read Something Wonderful, Merriam-Webster word of the day, Standard Ebooks (Meditations). Their names and URLs are in /Users/orlanquijada/.t3/worktrees/portfolio/chore-portfolio-v2-deps-82aab98391571323/apps/daily/evals/design/references.json.

## Rubric
Score each criterion from 1 to 10. One decimal is allowed. 10 means best in class. Base every score on what the screenshots show, compared with the references.
- visual_hierarchy: what gets attention first, and how clear the reading order is.
- typography: typeface choice, the type scale, line length, leading and rhythm.
- spacing_layout_rhythm: grid, alignment, whitespace, density and vertical rhythm.
- color_contrast: palette, legibility, contrast and accent use.
- components_consistency: nav, cards, buttons, tags and icons, and how consistent they are across pages.
- polish_detail: states, radii, borders, icons, edge cases and finish. Motion can't be seen in still shots, so judge only what is visible.
- mobile_responsive: the quality of the 390px layouts.
- originality_personality: a distinct point of view versus a generic template.
- overall: your holistic score. It doesn't have to be the mean.

Score the subject and EVERY reference on all 8 criteria plus overall. Don't anchor on any expected number. Be honest and specific.

## Output
Reply with ONE fenced ```json block and nothing after it:
{
  "subject": {
    "scores": {"visual_hierarchy": <n>, "typography": <n>, "spacing_layout_rhythm": <n>, "color_contrast": <n>, "components_consistency": <n>, "polish_detail": <n>, "mobile_responsive": <n>, "originality_personality": <n>},
    "overall": <n>,
    "rationale": {"<criterion>": "<one sentence>", ...for all 8},
    "strengths": ["<short>", ...],
    "weaknesses": [{"issue": "<specific>", "where": "<page + viewport>", "severity": "high|medium|low"}, ...],
    "top_fixes": ["<concrete, scoped fix, most impactful first>", ...up to 5]
  },
  "references": {
    "bible-votd": {"scores": {...same 8 keys...}, "overall": <n>},
    "poetry-foundation": {"scores": {...same 8 keys...}, "overall": <n>},
    "read-something-wonderful": {"scores": {...same 8 keys...}, "overall": <n>},
    "merriam-webster": {"scores": {...same 8 keys...}, "overall": <n>},
    "standard-ebooks": {"scores": {...same 8 keys...}, "overall": <n>}
  },
  "calibration_note": "<1-2 sentences on how the subject compares with the panel>"
}
