import { format } from "date-fns";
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
import { getValidDates } from "@/lib/content";
import type { Daily, DailyDate } from "@/lib/like";
import { getAdjacentDates, toDate } from "@/lib/utils";
import { bodyComponents, quoteComponents } from "./DailyDetail.components";
import styles from "./DailyDetail.module.css";

// Frontmatter skips the next.config MDX pipeline, so curl its quotes here.
const mdxOptions: MDXRemoteOptions = {
  mdxOptions: { remarkPlugins: [remarkSmartypants] },
};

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
              <p className="text-olive-11 text-lg tracking-[0.12em] [font-variant-caps:all-small-caps]">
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

            <figure className="text-olive-11 mx-3 mt-10 md:mx-8">
              <blockquote className={`${styles.quote} italic`}>
                <MDXRemote
                  components={quoteComponents}
                  options={mdxOptions}
                  source={frontmatter.quote}
                />
              </blockquote>
              <figcaption className="mt-3 text-right text-lg tracking-[0.04em] [font-variant-caps:small-caps]">
                — {frontmatter.author},{" "}
                <cite className="[font-variant-caps:normal]">
                  {frontmatter.book}
                </cite>
                , {frontmatter.section}
              </figcaption>
            </figure>

            <article className={`${styles.body} mt-10 text-xl`}>
              <Body components={bodyComponents} />
            </article>
          </main>
        </div>
      </LikeWrapper>
    </LikedContentProvider>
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
