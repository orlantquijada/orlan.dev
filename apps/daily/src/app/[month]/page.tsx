import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DailyCalendar from "@/components/DailyCalendar";
import { Likes } from "@/components/Likes";
import { columnStyles } from "@/components/SiteFooter";
import { getTitles } from "@/lib/content";
import type { Month } from "@/lib/like";
import { isValidMonth, monthSchema, monthSubjectsMap } from "@/lib/like";
import { capitalize, cn } from "@/lib/utils";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ month: Month }>;
};

export async function generateStaticParams() {
  return monthSchema.options.map((month) => ({ month }));
}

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
    <main className={cn(styles.main, columnStyles, "min-h-screen")}>
      <Suspense>
        <DailyCalendar titles={await getTitles()} />
      </Suspense>
      <Likes />
    </main>
  );
}

export const dynamicParams = false;
