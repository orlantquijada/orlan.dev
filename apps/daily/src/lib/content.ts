import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { remark } from "remark";
import remarkSmartypants from "remark-smartypants";
import strip from "strip-markdown";
import type { Daily, DailyDate } from "./like";

async function getAllCalendarFiles(dir: string) {
  const months = await fs.readdir(dir, { withFileTypes: true });

  const monthDirectories = months.filter((month) => month.isDirectory());
  const filesByMonth = await Promise.all(
    monthDirectories.map(async (month) => {
      const monthPath = path.join(dir, month.name);
      const files = await fs.readdir(monthPath);

      return files
        .filter((file) => file.endsWith(".mdx"))
        .map((file) => path.join(monthPath, file));
    })
  );

  return filesByMonth.flat();
}

export function getFiles() {
  return getAllCalendarFiles(path.join(process.cwd(), "src", "content"));
}

// Wrapped in React `cache()` so a single render pass scans the content dir once,
// even though `getValidDates`/`isValidDate` run from generateStaticParams,
// generateMetadata, and the page body. Per-request scope — no cross-request
// staleness, so the daily rollover stays correct.
export const getValidDates = cache(async (): Promise<DailyDate[]> => {
  const files = await getFiles();

  return files.map((fileName) => {
    const [month, day] = fileName.split("/").slice(-2);

    // removes file extension
    const [_day] = day.split(".");

    return {
      day: _day,
      month,
    };
  });
});

export async function isValidDate(date: DailyDate) {
  return Boolean(
    (await getValidDates()).find(
      ({ day, month }) => day === date.day && month === date.month
    )
  );
}

// Keyed on primitive (month, day) args, not the DailyDate object: React `cache()`
// compares args by reference, so two callers passing distinct `{ day, month }`
// literals for the same date would otherwise each re-parse the MDX. The public
// signature stays object-based for call sites.
const loadDaily = cache(async (month: string, day: string) => {
  const { default: Body, frontmatter } = await import(
    `@/content/${month}/${day}.mdx`
  );

  return { Body, frontmatter: frontmatter as Daily };
});

export function getDaily({ day, month }: DailyDate) {
  return loadDaily(month, day);
}

export type Titles = Record<string, Record<string, string>>;

// Curly quotes like the entry page, which runs frontmatter through smartypants.
export async function toPlainTitle(markdown: string) {
  const file = await remark()
    .use(remarkSmartypants)
    .use(strip)
    .process(markdown);
  return String(file).trim();
}

// Plain-text entry titles keyed by month, then day, for the month calendar.
export async function getTitles() {
  const entries = await Promise.all(
    (await getValidDates()).map(async (date) => {
      const { frontmatter } = await getDaily(date);
      const title = await toPlainTitle(frontmatter.title);
      return { ...date, title };
    })
  );

  const titles: Titles = {};
  for (const { day, month, title } of entries) {
    titles[month] ??= {};
    titles[month][day] = title;
  }
  return titles;
}
