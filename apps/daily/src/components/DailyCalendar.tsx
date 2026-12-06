"use client";

import { HeartFilledIcon } from "@radix-ui/react-icons";
import { addMonths, format } from "date-fns";
import type { PanInfo } from "motion/react";
import { motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DragEvent, MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { buttonStyles } from "@/components/Actions";
import { getMonthDays } from "@/components/Calendar";
import type { Titles } from "@/lib/content";
import type { Month } from "@/lib/like";
import { getAllLikedDates, monthSchema, monthSubjectsMap } from "@/lib/like";
import { cn } from "@/lib/utils";
import styles from "./DailyCalendar.module.css";

const Months = monthSchema.options;
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NAVIGATION_OFFSET = 100;
const labelStyles = "tracking-[0.08em] [font-variant-caps:all-small-caps]";

function toMonth(date: Date) {
  return Months[date.getMonth()];
}

function monthToDate(month: Month) {
  return new Date(new Date().getFullYear(), Months.indexOf(month), 1);
}

function dayKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

const subscribeNever = () => () => undefined;

// Read on the client only: the page is prerendered, so a build-time "today"
// would be stale.
function useTodayKey() {
  return useSyncExternalStore(
    subscribeNever,
    () => dayKey(new Date()),
    () => null
  );
}

function useLikedDays(month: Month) {
  const [days, setDays] = useState<string[]>([]);
  useEffect(() => {
    setDays(getAllLikedDates(month).map(({ day }) => day));
  }, [month]);
  return days;
}

function preventDragStart(event: DragEvent) {
  event.preventDefault();
}

type Day = {
  date: Date;
  href: string;
  isInCurrentMonth: boolean;
  isLiked: boolean;
  isToday: boolean;
  label: string;
  title: string | undefined;
};

export default function DailyCalendar({ titles }: { titles: Titles }) {
  const pathname = usePathname();
  const month = pathname.slice(1) as Month;
  const monthDate = monthToDate(month);
  const previousDate = addMonths(monthDate, -1);
  const nextDate = addMonths(monthDate, 1);

  const todayKey = useTodayKey();
  const likedDays = useLikedDays(month);

  const days: Day[] = getMonthDays(monthDate).map(
    ({ date, isInCurrentMonth }) => {
      const day = String(date.getDate());
      const title = isInCurrentMonth ? titles[month]?.[day] : undefined;
      const isLiked = isInCurrentMonth && likedDays.includes(day);
      const isToday = dayKey(date) === todayKey;
      return {
        date,
        href: `/${toMonth(date)}/${day}`,
        isInCurrentMonth,
        isLiked,
        isToday,
        label: [
          format(date, "MMMM d"),
          title,
          isToday && "today",
          isLiked && "liked",
        ]
          .filter(Boolean)
          .join(", "),
        title,
      };
    }
  );
  const entries = days.filter((day) => day.isInCurrentMonth);
  const currentMonth = todayKey ? toMonth(new Date()) : null;

  const x = useMotionValue(0);
  const opacity = useTransform(
    x,
    [-NAVIGATION_OFFSET, 0, NAVIGATION_OFFSET],
    [0.1, 1, 0.1]
  );

  function handleDragEnd(
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    const target =
      info.offset.x > NAVIGATION_OFFSET
        ? previousDate
        : info.offset.x < -NAVIGATION_OFFSET && nextDate;
    if (target) {
      window.history.pushState(null, "", `/${toMonth(target)}`);
    }
  }

  // A mouse drag that ends on the cell it started on still fires a click.
  // The grid springs back to x = 0 after a drag, so a moved grid means a drag.
  function preventClickAfterDrag(event: ReactMouseEvent) {
    if (x.get() !== 0) {
      event.preventDefault();
    }
  }

  return (
    <>
      <header className="flex flex-col items-center text-center">
        <p className="text-olive-12 text-lg tracking-[0.12em] [font-variant-caps:all-small-caps]">
          {format(monthDate, "MMMM y")}
        </p>
        <motion.h1
          className="text-olive-12 mt-1 text-4xl leading-tight font-medium text-balance md:text-5xl"
          style={{ opacity }}
        >
          {monthSubjectsMap[month]}
        </motion.h1>

        {/* A thumb index: every month one click away. */}
        <nav
          aria-label="Months"
          className="mt-4 grid w-full max-w-sm grid-cols-6 sm:mt-5 md:w-auto md:max-w-none md:grid-cols-12"
        >
          {Months.map((slug, i) => {
            const date = new Date(2024, i, 1);
            const isActive = slug === month;
            const isCurrent = slug === currentMonth;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                aria-label={`${format(date, "MMMM")}${isCurrent ? ", this month" : ""}`}
                className={cn(
                  buttonStyles,
                  labelStyles,
                  "relative text-lg",
                  isActive &&
                    "text-accent hover:text-accent underline decoration-1 underline-offset-[0.3em]"
                )}
                href={`/${slug}`}
                key={slug}
              >
                {format(date, "MMM")}
                {isCurrent && !isActive ? (
                  <span className="bg-olive-10 absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full" />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </header>

      <motion.div
        className="w-full"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.3}
        dragMomentum={false}
        onClickCapture={preventClickAfterDrag}
        onDragEnd={handleDragEnd}
        style={{ opacity, x }}
      >
        <div aria-hidden className="grid grid-cols-7 pb-2">
          {weekdays.map((weekday) => (
            <span
              className={cn(
                labelStyles,
                "text-olive-11 text-center text-base font-medium md:px-2.5 md:text-left md:text-lg"
              )}
              key={weekday}
            >
              {weekday}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 md:pt-px md:pl-px">
          {days.map((day) => (
            <DayCell day={day} key={day.href} />
          ))}
        </div>
      </motion.div>

      <section aria-labelledby="entries" className="w-full md:hidden">
        <h2
          className="text-olive-11 text-lg tracking-[0.12em] [font-variant-caps:all-small-caps]"
          id="entries"
        >
          All {entries.length} entries
        </h2>
        <ol className="list-none p-0">
          {entries.map((day) => (
            <DayRow day={day} key={day.href} />
          ))}
        </ol>
      </section>
    </>
  );
}

function Liked() {
  return (
    <HeartFilledIcon aria-hidden className="text-liked size-2.5 shrink-0" />
  );
}

function DayCell({ day }: { day: Day }) {
  return (
    <Link
      aria-label={day.label}
      className={cn(
        styles.day,
        "group focus-visible:outline-olive-8 relative flex h-14 flex-col items-center justify-center transition-colors duration-75 focus-visible:z-10 focus-visible:outline-2",
        // Overlapping borders on every cell, so the grid reads as one rectangle.
        "md:border-olive-5 md:hover:bg-olive-3 md:-mt-px md:-ml-px md:h-auto md:min-h-30 md:items-stretch md:justify-start md:gap-1.5 md:border md:p-2.5",
        day.isToday && "md:bg-olive-2"
      )}
      href={day.href}
      onDragStart={preventDragStart}
      prefetch={false}
    >
      <span className="flex items-center gap-1.5">
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full text-base leading-none tabular-nums transition-colors md:size-7 md:text-lg md:font-semibold",
            // Numbers sit flush with the title; only today's disc overhangs.
            day.isToday ? "md:-ml-1.5" : "md:justify-items-start",
            day.isInCurrentMonth ? "text-olive-12" : "text-olive-8",
            // A soft disc makes each mobile day read as a button.
            day.isInCurrentMonth &&
              !day.isToday &&
              "max-md:bg-olive-3 max-md:group-hover:bg-olive-4 max-md:group-active:bg-olive-5",
            day.isToday && "bg-accent text-olive-1"
          )}
        >
          {format(day.date, "d")}
        </span>
        {day.isLiked ? (
          <span className="hidden md:inline">
            <Liked />
          </span>
        ) : null}
      </span>
      {day.isLiked ? (
        <span className="absolute bottom-0 md:hidden">
          <Liked />
        </span>
      ) : null}
      {day.title ? (
        <span className="text-olive-11 hidden text-[0.9375rem] leading-snug text-pretty md:block">
          {day.title}
        </span>
      ) : null}
    </Link>
  );
}

function DayRow({ day }: { day: Day }) {
  return (
    <li className="border-olive-4 border-t first:border-t-0">
      <Link
        className="hover:bg-olive-2 -mx-2 flex items-baseline gap-3 px-2 py-3 transition-colors"
        href={day.href}
        prefetch={false}
      >
        <span
          className={cn(
            "text-olive-11 w-7 shrink-0 text-right tabular-nums",
            day.isToday && "text-olive-12 font-semibold"
          )}
        >
          {format(day.date, "d")}
        </span>
        <span className="text-olive-12 flex-1 text-lg leading-snug">
          {day.title ?? "Untitled"}
          {day.isToday ? (
            <span className="text-olive-11 ml-2 text-sm tracking-[0.14em] uppercase">
              Today
            </span>
          ) : null}
        </span>
        {day.isLiked ? (
          <span className="self-center">
            <Liked />
            <span className="sr-only">Liked</span>
          </span>
        ) : null}
      </Link>
    </li>
  );
}
