import { format } from "date-fns";
import Link from "next/link";
import type {
  MDXComponents,
  MDXRemoteOptions,
} from "next-mdx-remote-client/rsc";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import ReactDOM from "react-dom";
import remarkSmartypants from "remark-smartypants";
import Actions from "@/components/Actions";
import LikeWrapper from "@/components/LikeWrapper";
import { LikedContentProvider } from "@/hooks/useLikedContext";
import { getDaily, getValidDates } from "@/lib/content";
import type { Daily, DailyDate } from "@/lib/like";
import { cn, getAdjacentDates, toDate } from "@/lib/utils";
import { bodyComponents, quoteComponents } from "./DailyDetail.components";
import styles from "./DailyDetail.module.css";

// Frontmatter skips the next.config MDX pipeline, so curl its quotes here.
const mdxOptions: MDXRemoteOptions = {
  mdxOptions: { remarkPlugins: [remarkSmartypants] },
};

const inlineComponents = {
  p: ({ children }) => children,
} satisfies MDXComponents;

type DailyDetailProps = {
  // biome-ignore lint/suspicious/noExplicitAny: mdx content
  Body: any;
  date: DailyDate;
  frontmatter: Daily;
};

export default async function DailyDetail({
  Body,
  date,
  frontmatter,
}: DailyDetailProps) {
  const { day, month } = date;
  const dateFormat = format(toDate(date), "LLLL do");
  const { prev, next } = getAdjacentDates(date, await getValidDates());

  ReactDOM.preload("/heart.webp", { as: "image", type: "image/webp" });

  return (
    <LikedContentProvider daily={{ day, month }}>
      <LikeWrapper>
        <div
          className={`${styles.container} min-h-screen animate-[fade-in_1s_both]`}
        >
          <HiddenHeader dateFormat={dateFormat} frontmatter={frontmatter} />

          <main className="mx-auto flex max-w-(--content-max-width) flex-col px-(--content-px) pt-(--header-height) pb-24">
            <header className="flex flex-col items-center text-center">
              <p className="text-olive-12 text-lg tracking-[0.12em] [font-variant-caps:all-small-caps]">
                {dateFormat}
              </p>
              <MDXRemote
                components={
                  {
                    p: (props) => (
                      <h1
                        {...props}
                        className="mt-1 text-4xl leading-tight font-medium text-balance md:text-5xl"
                      />
                    ),
                  } satisfies MDXComponents
                }
                options={mdxOptions}
                source={frontmatter.title}
              />
              <Actions day={day} month={month} next={next} prev={prev} />
            </header>

            <figure className="mx-3 mt-6 md:mx-8 md:mt-10">
              <blockquote className={`${styles.quote} italic`}>
                <MDXRemote
                  components={quoteComponents}
                  options={mdxOptions}
                  source={frontmatter.quote}
                />
              </blockquote>
              <figcaption className="mt-2 text-right text-lg tracking-[0.04em] [font-variant-caps:small-caps] md:mt-3">
                — {frontmatter.author},{" "}
                <cite className="[font-variant-caps:normal]">
                  {frontmatter.book}
                </cite>
                , {frontmatter.section}
              </figcaption>
            </figure>

            <article className={`${styles.body} mt-7 text-xl md:mt-10`}>
              <Body components={bodyComponents} />
            </article>

            <EntryFooter month={month} next={next} prev={prev} />
          </main>
        </div>
      </LikeWrapper>
    </LikedContentProvider>
  );
}

function EntryFooter({
  month,
  prev,
  next,
}: {
  month: string;
  prev: DailyDate;
  next: DailyDate;
}) {
  return (
    <nav
      aria-label="More entries"
      className="border-olive-6 mt-16 flex flex-col gap-8 border-t pt-8"
    >
      <div className="grid grid-cols-2 gap-6 sm:gap-10">
        <AdjacentEntry date={prev} direction="Previous" />
        <AdjacentEntry date={next} direction="Next" />
      </div>
      <Link
        className="decoration-olive-8 hover:decoration-olive-12 self-center text-lg tracking-[0.08em] underline underline-offset-4 [font-variant-caps:all-small-caps]"
        href={`/${month}`}
      >
        All of {format(toDate({ day: "1", month }), "LLLL")}
      </Link>
    </nav>
  );
}

async function AdjacentEntry({
  date,
  direction,
}: {
  date: DailyDate;
  direction: "Previous" | "Next";
}) {
  const { frontmatter } = await getDaily(date);
  const isNext = direction === "Next";

  return (
    <Link
      className={cn("group flex flex-col gap-1", isNext && "text-right")}
      href={`/${date.month}/${date.day}`}
      rel={isNext ? "next" : "prev"}
    >
      <span className="text-lg tracking-[0.08em] [font-variant-caps:all-small-caps]">
        {isNext
          ? `${format(toDate(date), "LLLL do")} ›`
          : `‹ ${format(toDate(date), "LLLL do")}`}
      </span>
      <span className="group-hover:decoration-olive-8 text-lg text-balance italic group-hover:underline group-hover:underline-offset-4 sm:text-xl [&_em]:not-italic">
        <MDXRemote
          components={inlineComponents}
          options={mdxOptions}
          source={frontmatter.title}
        />
      </span>
    </Link>
  );
}

function HiddenHeader({
  frontmatter,
  dateFormat,
}: {
  frontmatter: Daily;
  dateFormat: string;
}) {
  return (
    <header>
      <div className="border-b-olive-6 bg-background fixed inset-x-0 top-0 flex h-12 items-center border-b">
        <div className="mx-auto flex w-full max-w-(--content-max-width) justify-between gap-4 px-(--content-px)">
          <MDXRemote
            components={
              {
                p: (props) => <p {...props} className="truncate" />,
              } satisfies MDXComponents
            }
            options={mdxOptions}
            source={frontmatter.title}
          />

          <span className="shrink-0 text-base">{dateFormat}</span>
        </div>
      </div>

      <div className="bg-background absolute inset-x-0 top-0 h-(--header-height)" />
    </header>
  );
}
