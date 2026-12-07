import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import DailyCalendar from "@/components/DailyCalendar";
import DaysLeft from "@/components/DaysLeft";
import { Likes } from "@/components/Likes";
import { getTitles } from "@/lib/content";
import type { Month } from "@/lib/like";
import { isValidMonth, monthSchema, monthSubjectsMap } from "@/lib/like";
import { capitalize } from "@/lib/utils";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ month: Month }>;
};

export async function generateStaticParams() {
  return monthSchema.options.map((month) => ({ month }));
}

export const viewport: Viewport = {
  themeColor: "#fcfdfc",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { month } = await params;

  if (!isValidMonth(month)) {
    notFound();
  }

  const capitalizedMonth = capitalize(month);
  const subject = monthSubjectsMap[month];

  const title = `${capitalizedMonth} — ${subject}`;

  return {
    description: subject,
    openGraph: {
      description: subject,
      title,
      type: "article",
    },
    title,
    twitter: {
      card: "summary_large_image",
      description: subject,
      title,
    },
  };
}

export default async function MonthPage({ params }: Props) {
  const { month } = await params;

  if (!isValidMonth(month)) {
    notFound();
  }

  return (
    <ViewTransition>
      <main
        className={`${styles.main} mx-auto flex min-h-screen max-w-(--calendar-max-width) flex-col items-center gap-6 px-(--content-padding-x) pt-(--content-padding-y)`}
      >
        <Suspense>
          <DailyCalendar titles={await getTitles()} />
        </Suspense>
        <Likes />
        <DaysLeft />
      </main>
    </ViewTransition>
  );
}

export const dynamicParams = false;
