import { describe, expect, it } from "vitest";
import { monthSchema } from "./like";
import { getAdjacentDates, toDate } from "./utils";

// Every day of a leap year, in shuffled (filesystem-like) order.
const allDates = monthSchema.options
  .flatMap((month, i) =>
    Array.from({ length: new Date(2024, i + 1, 0).getDate() }, (_, d) => ({
      day: String(d + 1),
      month,
    }))
  )
  .reverse();

const adjacent = (month: string, day: string) =>
  getAdjacentDates({ day, month }, allDates);

describe("getAdjacentDates", () => {
  it("wraps Dec 31 -> Jan 1 and back", () => {
    expect(adjacent("december", "31").next).toEqual({
      day: "1",
      month: "january",
    });
    expect(adjacent("january", "1").prev).toEqual({
      day: "31",
      month: "december",
    });
  });

  it("crosses month boundaries", () => {
    expect(adjacent("april", "30").next).toEqual({ day: "1", month: "may" });
    expect(adjacent("september", "21")).toEqual({
      next: { day: "22", month: "september" },
      prev: { day: "20", month: "september" },
    });
  });

  it("includes Feb 29 (febuary)", () => {
    expect(adjacent("march", "1").prev).toEqual({
      day: "29",
      month: "febuary",
    });
    expect(adjacent("febuary", "29").next).toEqual({
      day: "1",
      month: "march",
    });
  });
});

describe("toDate", () => {
  it("keeps febuary/29 in February", () => {
    expect(toDate({ day: "29", month: "febuary" }).getMonth()).toBe(1);
  });
});
