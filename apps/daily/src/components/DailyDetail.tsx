import { format, getDayOfYear } from "date-fns";
import Link from "next/link";
import type {
  MDXComponents,
  MDXRemoteOptions,
} from "next-mdx-remote-client/rsc";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import ReactDOM from "react-dom";
import remarkSmartypants from "remark-smartypants";
import Actions from "@/components/Actions";
import DayNav from "@/components/DayNav";
import LikeWrapper from "@/components/LikeWrapper";
import { LikedContentProvider } from "@/hooks/useLikedContext";
import { getDaily, getValidDates } from "@/lib/content";
import { copy } from "@/lib/copy";
import type { Daily, DailyDate } from "@/lib/like";
import { rehypeWords } from "@/lib/motion";
import { cn, getAdjacentDates, markQuote, toDate } from "@/lib/utils";
import { bodyComponents, quoteComponents } from "./DailyDetail.components";
import styles from "./DailyDetail.module.css";

// Frontmatter skips the next.config MDX pipeline, so curl its quotes here.
const mdxOptions: MDXRemoteOptions = {
  mdxOptions: { remarkPlugins: [remarkSmartypants] },
};

const quoteOptions: MDXRemoteOptions = {
  mdxOptions: {
    rehypePlugins: [rehypeWords],
    remarkPlugins: [remarkSmartypants],
  },
};

const inlineComponents = {
  p: ({ children }) => children,
} satisfies MDXComponents;

const tagStyles = "font-mono text-sm text-muted uppercase tracking-wide";

// Shorter quotes get bigger type, so every quote fills about one poster.
function quoteSize(quote: string) {
  if (quote.length <= 160) {
    return "text-[clamp(2.25rem,6.4vw,4.5rem)] max-w-[20ch]";
  }
  if (quote.length <= 360) {
    return "text-[clamp(1.875rem,4.6vw,3.375rem)] max-w-[24ch]";
  }
  return "text-[clamp(1.5rem,3.3vw,2.5rem)] max-w-[30ch]";
}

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
  const dayDate = toDate(date);
  const { prev, next } = getAdjacentDates(date, await getValidDates());

  ReactDOM.preload("/heart.webp", { as: "image", type: "image/webp" });

  return (
    <LikedContentProvider daily={{ day, month }}>
      <LikeWrapper>
        <div className="min-h-screen">
          <HiddenHeader
            dateFormat={format(dayDate, "MMM d")}
            frontmatter={frontmatter}
          />

          <DayNav
            key={`${month}/${day}`}
            next={`/${next.month}/${next.day}`}
            prev={`/${prev.month}/${prev.day}`}
          >
            <main className={styles.page} data-rail>
              <header className={styles.date}>
                <p className="text-accent font-display wonky text-[clamp(8.5rem,22vw,13rem)] leading-[0.8] font-semibold tracking-tight tabular-nums">
                  <span className="sr-only">{day}</span>
                  <span aria-hidden className={styles.digits}>
                    {[...day.padStart(2, "0")].map((digit, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: digits are positional
                      <span className={styles.digit} key={i}>
                        {digit}
                      </span>
                    ))}
                  </span>
                </p>
                <p className={cn(tagStyles, "mt-3 md:mt-5")}>
                  {format(dayDate, "LLLL")}{" "}
                  <span aria-hidden className="text-rule">
                    /
                  </span>{" "}
                  <span className="sr-only">day </span>
                  {getDayOfYear(dayDate)} of 366
                </p>
                <Actions
                  className="mt-8 flex flex-col items-start max-lg:hidden"
                  day={day}
                  month={month}
                />
              </header>

              <div className={styles.content}>
                <figure>
                  <blockquote
                    className={cn(
                      styles.quote,
                      quoteSize(frontmatter.quote),
                      // After the size: twMerge drops a leading set before it.
                      "font-display wonky leading-[1.06] font-medium tracking-[-0.015em] text-pretty"
                    )}
                  >
                    <MDXRemote
                      components={quoteComponents}
                      options={quoteOptions}
                      source={markQuote(frontmatter.quote)}
                    />
                  </blockquote>
                  <figcaption className={cn(tagStyles, "mt-5 md:mt-7")}>
                    {frontmatter.author} ·{" "}
                    <cite className="not-italic">{frontmatter.book}</cite>{" "}
                    {frontmatter.section}
                  </figcaption>
                </figure>

                <div className="border-rule mt-12 border-t pt-8 md:mt-16 md:pt-10">
                  <MDXRemote
                    components={
                      {
                        p: (props) => (
                          <h1
                            {...props}
                            className="font-display text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl"
                          />
                        ),
                      } satisfies MDXComponents
                    }
                    options={mdxOptions}
                    source={frontmatter.title}
                  />
                  {/* Mobile: two even columns, sharing gets the full second row. */}
                  <Actions
                    className="mt-4 grid grid-cols-2 justify-items-start gap-y-1 *:last:col-span-2 sm:flex sm:flex-wrap sm:gap-x-4 lg:hidden"
                    day={day}
                    month={month}
                  />
                </div>

                <article
                  className={cn(styles.body, "mt-8 text-xl leading-relaxed")}
                >
                  <Body components={bodyComponents} />
                </article>

                <EntryFooter month={month} next={next} prev={prev} />
              </div>
            </main>
          </DayNav>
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
      className="border-rule mt-16 flex flex-col gap-8 border-t pt-8"
    >
      <div className="grid grid-cols-2 gap-6 sm:gap-10">
        <AdjacentEntry date={prev} direction="Previous" />
        <AdjacentEntry date={next} direction="Next" />
      </div>
      <Link
        className="text-accent decoration-accent/40 hover:decoration-accent flex min-h-11 items-center self-start font-mono text-sm underline underline-offset-4"
        href={`/${month}`}
      >
        {copy.monthLink(format(toDate({ day: "1", month }), "LLLL"))} →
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
  const when = format(toDate(date), "MMM d");

  return (
    <Link
      className={cn("group flex flex-col gap-2", isNext && "text-right")}
      href={`/${date.month}/${date.day}`}
      rel={isNext ? "next" : "prev"}
    >
      <span className={tagStyles}>
        {isNext ? (
          <>
            <span className="max-sm:sr-only">{copy.next} · </span>
            {when} →
          </>
        ) : (
          <>
            ← {when}
            <span className="max-sm:sr-only"> · {copy.prev}</span>
          </>
        )}
      </span>
      <span className="font-display group-hover:text-accent text-lg leading-snug font-semibold text-balance transition-colors sm:text-xl">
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
      <div className="border-rule bg-paper fixed inset-x-0 top-0 flex h-12 items-center border-b">
        <div className="mx-auto flex w-full max-w-6xl justify-between gap-4 px-4 md:px-10">
          <MDXRemote
            components={
              {
                p: (props) => (
                  <p
                    {...props}
                    className="font-display truncate font-semibold"
                  />
                ),
              } satisfies MDXComponents
            }
            options={mdxOptions}
            source={frontmatter.title}
          />

          <span className="text-accent shrink-0 font-mono text-sm leading-6 uppercase">
            {dateFormat}
          </span>
        </div>
      </div>

      <div className="bg-paper absolute inset-x-0 top-0 h-(--header-height)" />
    </header>
  );
}
