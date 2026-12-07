import { format } from "date-fns";
import Link from "next/link";
import type { MDXComponents } from "next-mdx-remote-client/rsc";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import { ViewTransition } from "react";
import ReactDOM from "react-dom";
import Actions from "@/components/Actions";
import DayKeys from "@/components/DayKeys";
import FirstLoadFade from "@/components/FirstLoadFade";
import LikeWrapper from "@/components/LikeWrapper";
import { LikedContentProvider } from "@/hooks/useLikedContext";
import { CONTENT_ID } from "@/hooks/useShowActions";
import { getDaily, getValidDates } from "@/lib/content";
import type { Daily, DailyDate } from "@/lib/like";
import { cn, getAdjacentDates, toDate } from "@/lib/utils";
import { bodyComponents, quoteComponents } from "./DailyDetail.components";
import styles from "./DailyDetail.module.css";

function toDateFormat({ day, month }: DailyDate) {
  const year = new Date().getFullYear();
  // Convert month name to month index
  const monthIndex = new Date(`${month} 1, ${year}`).getMonth();
  return format(new Date(year, monthIndex, Number(day)), "LLLL do");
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
  const dateFormat = toDateFormat(date);
  const { prev, next } = getAdjacentDates(date, await getValidDates());

  ReactDOM.preload("/heart.webp", { as: "image", type: "image/webp" });

  return (
    // Outermost, so day-to-day navigations count as an exit and an enter.
    <ViewTransition>
      <LikedContentProvider daily={{ day, month }}>
        <LikeWrapper>
          <FirstLoadFade className={`${styles.container} min-h-screen`}>
            <HiddenHeader dateFormat={dateFormat} frontmatter={frontmatter} />

            <main
              // On desktop the column fills the screen so the day nav sits at the bottom,
              // level with the floating actions (bottom-10), even on short entries.
              className="mx-auto flex max-w-(--content-max-width) flex-col items-center px-(--content-px) pt-(--header-height) pb-[calc(2.5rem+var(--icon-button-size))] lg:min-h-dvh lg:pb-10"
              id={CONTENT_ID}
            >
              <div className="mb-8 flex flex-col items-center self-center">
                <span className="text-base">{dateFormat}</span>
                <MDXRemote
                  components={
                    {
                      p: (props) => (
                        <h1
                          {...props}
                          className="text-center text-2xl font-bold"
                        />
                      ),
                    } satisfies MDXComponents
                  }
                  source={frontmatter.title}
                />
              </div>

              <q className={styles.quote}>
                <MDXRemote
                  components={quoteComponents}
                  source={frontmatter.quote}
                />
              </q>

              <address className="mt-2 self-end text-base not-italic">
                — {frontmatter.author}, <em>{frontmatter.book}</em>,{" "}
                {frontmatter.section}
              </address>

              <article className={`${styles.body} mt-10 w-full lg:mb-16`}>
                <Body components={bodyComponents} />
              </article>

              <EntryFooter month={month} next={next} prev={prev} />
            </main>

            <Actions day={day} month={month} />
          </FirstLoadFade>
        </LikeWrapper>
      </LikedContentProvider>
    </ViewTransition>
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
      className="border-olive-6 mt-16 flex w-full flex-col gap-6 border-t pt-6 lg:mt-auto"
    >
      <DayKeys
        next={`/${next.month}/${next.day}`}
        prev={`/${prev.month}/${prev.day}`}
      />
      <p className="sr-only">
        Tip: the left and right arrow keys turn the day.
      </p>
      <div className="grid grid-cols-2 gap-6 sm:gap-10">
        <AdjacentEntry date={prev} direction="prev" />
        <AdjacentEntry date={next} direction="next" />
      </div>
      <Link
        className="text-olive-11 decoration-olive-7 hover:text-olive-12 hover:decoration-olive-12 self-start text-base underline underline-offset-4 transition-colors"
        href={`/${month}`}
      >
        All of {format(toDate({ day: "1", month }), "LLLL")} →
      </Link>
    </nav>
  );
}

async function AdjacentEntry({
  date,
  direction,
}: {
  date: DailyDate;
  direction: "prev" | "next";
}) {
  const { frontmatter } = await getDaily(date);
  const isNext = direction === "next";
  const shortDate = format(toDate(date), "MMM d");

  return (
    <Link
      aria-keyshortcuts={isNext ? "ArrowRight" : "ArrowLeft"}
      className={cn("group flex flex-col gap-1", isNext && "text-right")}
      href={`/${date.month}/${date.day}`}
      rel={direction}
    >
      {/* The words drop on phones so the label stays on one line. */}
      <span className="text-olive-11 text-base">
        {isNext ? (
          <>
            <span className="max-sm:sr-only">the day after · </span>
            {shortDate} →
          </>
        ) : (
          <>
            ← {shortDate}
            <span className="max-sm:sr-only"> · the day before</span>
          </>
        )}
      </span>
      <span className="text-lg leading-snug font-bold text-balance group-hover:underline group-hover:underline-offset-4">
        <MDXRemote
          components={{ p: ({ children }) => children } satisfies MDXComponents}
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
            source={frontmatter.title}
          />

          <span className="shrink-0 text-base">{dateFormat}</span>
        </div>
      </div>

      <div className="bg-background absolute inset-x-0 top-0 h-(--header-height)" />
    </header>
  );
}
