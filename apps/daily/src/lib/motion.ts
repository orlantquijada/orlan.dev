// Pure helpers behind the entry's motion and day navigation.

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

export type Direction = "prev" | "next";

type KeyLike = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  defaultPrevented: boolean;
  target: EventTarget | null;
};

const EDITABLE =
  "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

// ArrowLeft/ArrowRight -> previous/next day, unless a modifier is held or the
// user is typing.
export function keyDirection(event: KeyLike): Direction | null {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  ) {
    return null;
  }
  const target = event.target as Element | null;
  if (target?.closest?.(EDITABLE)) {
    return null;
  }
  if (event.key === "ArrowLeft") {
    return "prev";
  }
  if (event.key === "ArrowRight") {
    return "next";
  }
  return null;
}

const SWIPE_PX = 60;
const EDGE_PX = 24;

// A swipe counts when it travels SWIPE_PX sideways and at least twice as far
// sideways as down, so vertical scrolling never navigates. Touches starting at
// the screen edge belong to the browser's own back/forward gesture.
export function swipeDirection(
  start: { x: number; y: number },
  end: { x: number; y: number },
  width: number
): Direction | null {
  if (start.x < EDGE_PX || start.x > width - EDGE_PX) {
    return null;
  }
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < 2 * Math.abs(dy)) {
    return null;
  }
  // Swipe left pulls in the next page, like turning one.
  return dx < 0 ? "next" : "prev";
}
