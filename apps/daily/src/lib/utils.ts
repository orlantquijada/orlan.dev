import { TZDate } from "@date-fns/tz";
import type { ClassValue } from "clsx";
import clsx from "clsx";
import { remark } from "remark";
import remarkSmartypants from "remark-smartypants";
import strip from "strip-markdown";
import { twMerge } from "tailwind-merge";
import type { DailyDate, Month } from "./like";
import { monthSchema } from "./like";

export function cn(...args: ClassValue[]) {
  return twMerge(clsx(args));
}

// Types for the result object with discriminated union
type Success<T> = {
  data: T;
  error: null;
};

type Failure<E> = {
  data: null;
  error: E;
};

type Result<T, E = Error> = Success<T> | Failure<E>;

// Main wrapper function
export async function tryCatch<T, E = Error>(
  promise: Promise<T>
): Promise<Result<T, E>> {
  try {
    const data = await promise;
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error as E };
  }
}

// Curly quotes first, so plain-text titles match the rendered entry.
export function stripMarkdown(markdown: string) {
  return remark().use(remarkSmartypants).use(strip).process(markdown);
}

export function getDailyDateToday(): DailyDate {
  const today = new TZDate(new Date(), "Asia/Manila");
  const month = monthSchema.options[today.getMonth()];
  const day = today.getDate().toString();

  return { day, month };
}

export function capitalize<T extends string>(str: T) {
  return `${str[0].toUpperCase()}${str.slice(1)}` as Capitalize<T>;
}

// 2024 is a leap year, so febuary/29 maps to a real date.
export function toDate({ day, month }: DailyDate) {
  return new Date(
    2024,
    monthSchema.options.indexOf(month as Month),
    Number(day)
  );
}

// Neighbours of `date` in calendar order, wrapping Dec 31 <-> Jan 1.
export function getAdjacentDates(date: DailyDate, validDates: DailyDate[]) {
  const sorted = [...validDates].sort(
    (a, b) => toDate(a).getTime() - toDate(b).getTime()
  );
  const i = sorted.findIndex(
    ({ day, month }) => day === date.day && month === date.month
  );

  return {
    next: sorted[(i + 1) % sorted.length],
    prev: sorted[(i - 1 + sorted.length) % sorted.length],
  };
}
