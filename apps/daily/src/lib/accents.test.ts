import { describe, expect, it } from "vitest";
import { accents, paper } from "./accents";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.039_28 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("month accents", () => {
  for (const [month, { light, dark }] of Object.entries(accents)) {
    it(`${month} clears 4.5:1 in both schemes`, () => {
      expect(contrast(light, paper.light)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(dark, paper.dark)).toBeGreaterThanOrEqual(4.5);
    });

    // Accent fills (today cell and disc, active month pill) set text-paper on bg-accent.
    it(`${month} fills keep paper text at 4.5:1 in both schemes`, () => {
      expect(contrast(paper.light, light)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(paper.dark, dark)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
