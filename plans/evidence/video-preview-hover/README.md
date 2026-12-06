# Video preview hover: before/after

Measured with `measure.spec.ts.txt` (Playwright, Chromium, cache off).
Times are ms after the hover on the "AI assistant" trigger.

| Network | Build  | Card in DOM | Spinner | Poster | `canplay` | `playing` |
|---------|--------|-------------|---------|--------|-----------|-----------|
| fast    | before | 63–69       | —       | 66–71  | 70–75     | 92–98     |
| fast    | after  | 68–70       | 68–70   | 71–72  | 76–77     | 99–103    |
| slow 3G | before | 69–77       | —       | ~1008  | ~2256     | ~2265     |
| slow 3G | after  | 66–71       | 66–71   | ~1007  | ~2254     | ~2264     |

Before, the card mounts at once but is transparent, so nothing shows until
the poster lands (~1 s on slow 3G). After, a gray card and spinner show at
once, and the video fades in on `canplay`.

Screenshots at 400 ms on slow 3G: `before-slow3g-400ms.png` (blank),
`after-slow3g-400ms.png` (card and spinner).
