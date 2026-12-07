import type { CSSProperties } from "react";
import type { Month } from "./like";

// One saturated ink per month. Both values clear 4.5:1 on their paper (see accents.test.ts).
export const accents = {
  january: { dark: "#7f9fff", light: "#1f4fd1" }, // cobalt
  febuary: { dark: "#ff7f63", light: "#c8361d" }, // tomato
  march: { dark: "#4fc983", light: "#17703f" }, // forest
  april: { dark: "#ff7ab5", light: "#b02266" }, // rose
  may: { dark: "#e9b632", light: "#8a6400" }, // marigold
  june: { dark: "#3fc8d4", light: "#0e6f7a" }, // teal
  july: { dark: "#ff8a47", light: "#b33a00" }, // tangerine
  august: { dark: "#b79bff", light: "#6a3fc0" }, // violet
  september: { dark: "#ef86d6", light: "#a12a8a" }, // plum
  october: { dark: "#5fb4f0", light: "#0a66a6" }, // sky
  november: { dark: "#a99cff", light: "#4b3bc4" }, // indigo
  december: { dark: "#ff6b7f", light: "#b0182f" }, // crimson
} satisfies Record<Month, { light: string; dark: string }>;

// Mirrors --paper in globals.css.
export const paper = { dark: "#1b1917", light: "#f4f1ea" };

// Spread on a wrapper; globals.css picks the value for the colour scheme.
export function accentStyle(month: string) {
  const { light, dark } = accents[month as Month] ?? accents.january;
  return { "--accent-dark": dark, "--accent-light": light } as CSSProperties;
}
