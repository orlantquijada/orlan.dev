import { defineConfig } from "@pandacss/dev";
import { preset } from "styled";

export default defineConfig({
  // Whether to use css reset
  preflight: true,

  // Where to look for your css declarations
  include: ["./src/**/*.{js,jsx,ts,tsx}", "../styled/src/**/*.{ts,tsx}"],

  // Files to exclude
  exclude: [],

  // Useful for theme customization
  theme: {
    extend: {},
  },

  presets: ["@pandacss/preset-base", "@pandacss/preset-panda", preset],
  // The output directory for your css system
  outdir: "styled-system",
  importMap: "styled",
});
