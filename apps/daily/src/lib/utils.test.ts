import { afterEach, describe, expect, it, vi } from "vitest";
import {
  capitalize,
  getDailyDateToday,
  markQuote,
  stripMarkdown,
} from "./utils";

afterEach(() => {
  vi.useRealTimers();
});

describe("capitalize", () => {
  it("uppercases the first character", () => {
    expect(capitalize("march")).toBe("March");
  });
});

describe("getDailyDateToday", () => {
  it("returns the project month name + day for a normal month (Manila tz)", () => {
    // 2026-06-13 14:00 Manila (UTC+8) => June 13
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-13T06:00:00.000Z"));
    expect(getDailyDateToday()).toEqual({ day: "13", month: "june" });
  });

  it("uses the project's 'febuary' spelling in February (regression)", () => {
    // 2026-02-15 14:00 Manila (UTC+8) => Feb 15
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-15T06:00:00.000Z"));
    expect(getDailyDateToday()).toEqual({ day: "15", month: "febuary" });
  });

  it("returns december for a December date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T06:00:00.000Z"));
    expect(getDailyDateToday()).toEqual({ day: "25", month: "december" });
  });
});

describe("stripMarkdown", () => {
  it("curls apostrophes and strips markdown", async () => {
    expect(
      String(
        await stripMarkdown("The Philosopher's *School* Is a Hospital")
      ).trim()
    ).toBe("The Philosopher’s School Is a Hospital");
  });
});

describe("markQuote", () => {
  it("marks the last sentence", () => {
    expect(markQuote("Get a hold. Keep the beat.\n")).toBe(
      "Get a hold. <mark>Keep the beat.</mark>"
    );
  });

  it("marks the last clause of a single sentence", () => {
    expect(markQuote("Waste no more time; be one.")).toBe(
      "Waste no more time; <mark>be one.</mark>"
    );
  });

  it("marks the whole quote when it cannot split", () => {
    expect(markQuote("Be one.")).toBe("<mark>Be one.</mark>");
  });

  it("stays inside the last paragraph", () => {
    expect(markQuote("One. Two.\n\nThree")).toBe(
      "One. Two.\n\n<mark>Three</mark>"
    );
  });

  it("leaves emphasis and lists alone", () => {
    expect(markQuote("Do *this*. Now.")).toBe("Do *this*. Now.");
    expect(markQuote("1. One\n2. Two")).toBe("1. One\n2. Two");
  });
});
