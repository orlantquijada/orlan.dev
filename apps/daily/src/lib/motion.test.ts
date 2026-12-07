import { describe, expect, it } from "vitest";
import { keyDirection, rehypeWords, swipeDirection } from "./motion";

const key = (k: string, extra: Record<string, unknown> = {}) => ({
  altKey: false,
  ctrlKey: false,
  defaultPrevented: false,
  key: k,
  metaKey: false,
  shiftKey: false,
  target: null,
  ...extra,
});

describe("keyDirection", () => {
  it("maps arrows to days", () => {
    expect(keyDirection(key("ArrowLeft"))).toBe("prev");
    expect(keyDirection(key("ArrowRight"))).toBe("next");
    expect(keyDirection(key("ArrowUp"))).toBeNull();
  });

  it("ignores modifiers, handled events and typing", () => {
    for (const mod of ["altKey", "ctrlKey", "metaKey", "shiftKey"]) {
      expect(keyDirection(key("ArrowRight", { [mod]: true }))).toBeNull();
    }
    expect(
      keyDirection(key("ArrowRight", { defaultPrevented: true }))
    ).toBeNull();
    const input = { closest: (s: string) => (s.includes("input") ? {} : null) };
    expect(keyDirection(key("ArrowRight", { target: input }))).toBeNull();
  });
});

describe("swipeDirection", () => {
  const at = (x: number, y = 300) => ({ x, y });

  it("swipe left is next, right is prev", () => {
    expect(swipeDirection(at(300), at(200), 390)).toBe("next");
    expect(swipeDirection(at(100), at(200), 390)).toBe("prev");
  });

  it("ignores short, mostly vertical and edge swipes", () => {
    expect(swipeDirection(at(200), at(160), 390)).toBeNull();
    expect(swipeDirection(at(300), at(200, 400), 390)).toBeNull();
    expect(swipeDirection(at(10), at(200), 390)).toBeNull();
    expect(swipeDirection(at(385), at(200), 390)).toBeNull();
  });
});

describe("rehypeWords", () => {
  it("wraps words, keeps spaces outside, staggers within 200ms", () => {
    const tree = {
      children: [
        {
          children: [
            { type: "text", value: "Be tolerant " },
            {
              children: [{ type: "text", value: "with others." }],
              name: "mark",
              type: "mdxJsxTextElement",
            },
          ],
          tagName: "p",
          type: "element",
        },
      ],
      type: "root",
    };
    rehypeWords()(tree);
    const [p] = tree.children;
    // biome-ignore lint/suspicious/noExplicitAny: test tree
    const words = (n: any): string[] =>
      n.properties?.className
        ? [`${n.children[0].value}@${n.properties.style}`]
        : (n.children ?? []).flatMap(words);
    expect(words(p)).toEqual([
      "Be@--delay:0ms",
      "tolerant@--delay:30ms",
      "with@--delay:60ms",
      "others.@--delay:90ms",
    ]);
    expect(p.children[1]).toEqual({ type: "text", value: " " });

    const long = {
      children: [{ type: "text", value: "word ".repeat(100) }],
      type: "root",
    };
    rehypeWords()(long);
    expect(words(long).at(-1)).toBe("word@--delay:200ms");
  });
});
