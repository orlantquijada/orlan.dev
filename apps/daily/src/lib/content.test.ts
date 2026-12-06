import { describe, expect, it } from "vitest";
import { toPlainTitle } from "./content";

describe("toPlainTitle", () => {
  it("curls apostrophes and strips markdown", async () => {
    expect(await toPlainTitle("The Philosopher's *School* Is a Hospital")).toBe(
      "The Philosopher’s School Is a Hospital"
    );
  });
});
