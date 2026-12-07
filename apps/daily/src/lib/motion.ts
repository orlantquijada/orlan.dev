// Pure helpers behind the entry's motion.

type Node = { type: string; value?: string; children?: Node[] };

// Word stagger: the whole quote lands within WORDS_MS, however long it is.
const WORDS_MS = 200;
const MAX_STEP_MS = 30;

const WORD = /\S+/gu;
const RUN = /\s+|\S+/gu;
const SPACE = /^\s/u;

// Rehype plugin: wraps each word of the quote in <span class="word"> with a
// --delay, so CSS can stagger the reveal with no JS. Spaces stay outside the
// spans so lines still wrap normally.
export function rehypeWords() {
  return (tree: Node) => {
    const texts: Node[] = [];
    const collect = (node: Node) => {
      if (node.type === "text") {
        texts.push(node);
      }
      node.children?.forEach(collect);
    };
    collect(tree);

    const total = texts.reduce(
      (n, t) => n + (t.value?.match(WORD)?.length ?? 0),
      0
    );
    const step = Math.min(MAX_STEP_MS, WORDS_MS / Math.max(total - 1, 1));
    let i = 0;
    const wrap = (value: string): Node => {
      const delay = Math.round(i * step);
      i += 1;
      return {
        children: [{ type: "text", value }],
        properties: { className: ["word"], style: `--delay:${delay}ms` },
        tagName: "span",
        type: "element",
      } as Node;
    };
    const walk = (node: Node): Node[] => {
      if (node.type === "text") {
        return (node.value?.match(RUN) ?? []).map((value) =>
          SPACE.test(value) ? { type: "text", value } : wrap(value)
        );
      }
      if (node.children) {
        node.children = node.children.flatMap(walk);
      }
      return [node];
    };
    walk(tree);
  };
}
