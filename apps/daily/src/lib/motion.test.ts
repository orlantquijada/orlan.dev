import { describe, expect, it } from "vitest";
import { rehypeWords } from "./motion";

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
