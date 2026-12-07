import type { MDXComponents } from "next-mdx-remote-client";
export const quoteComponents = {
  li: (props) => (
    <li
      {...props}
      className="pl-2 [counter-increment:list-counter] marker:[content:counter(list-counter)_')']"
    />
  ),
  ol: (props) => (
    <ol {...props} className="pl-[1.2em] [counter-reset:list-counter]" />
  ),
  p: (props) => <p {...props} className="not-first:mt-[0.6em]" />,
} satisfies MDXComponents;

export const bodyComponents = {
  blockquote: (props) => (
    <blockquote
      {...props}
      className="border-accent my-8 border-l-2 pl-5 italic [&>p:first-child::before]:content-[open-quote] [&>p:last-child::after]:content-[close-quote]"
    />
  ),
  ol: (props) => <ol {...props} className="my-6 list-decimal pl-8" />,
  p: (props) => <p {...props} className="not-first:mt-5" />,
  Text: (props) => <span {...props} />,
  ul: (props) => <ul {...props} className="my-6 list-disc pl-8" />,
} satisfies MDXComponents;
