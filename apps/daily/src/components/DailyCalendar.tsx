"use client";

import { HeartFilledIcon } from "@radix-ui/react-icons";
import { addMonths, format } from "date-fns";
import type { PanInfo } from "motion/react";
import { motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DragEvent, MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/Actions";
import { getMonthDays } from "@/components/Calendar";
import { useTodayKey } from "@/hooks/useToday";
import type { Titles } from "@/lib/content";
import { copy } from "@/lib/copy";
import type { Month } from "@/lib/like";
import { getAllLikedDates, monthSchema, monthSubjectsMap } from "@/lib/like";
import { cn } from "@/lib/utils";
import styles from "./DailyCalendar.module.css";

const Months = monthSchema.options;
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NAVIGATION_OFFSET = 100;
const tagStyles = "font-mono text-sm text-muted uppercase tracking-wide";

function toMonth(date: Date) {
  return Months[date.getMonth()];
}

function monthToDate(month: Month) {
  return new Date(new Date().getFullYear(), Months.indexOf(month), 1);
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
      const path = `${toMonth(date)}/${day}`;
      const title = isInCurrentMonth ? titles[month]?.[day] : undefined;
      const isLiked = isInCurrentMonth && likedDays.includes(day);
      const isToday = path === todayKey;
      return {
        date,
        href: `/${path}`,
        isInCurrentMonth,
        isLiked,
        isToday,
        label: [
          format(date, "MMMM d"),
          title,
          isToday && copy.navToday,
          isLiked && copy.like,
        ]
          .filter(Boolean)
          .join(", "),
        title,
      };
    }
  );
  const entries = days.filter((day) => day.isInCurrentMonth);
  const currentMonth = todayKey?.split("/")[0];
  const monthName = format(monthDate, "LLLL");
  const [lead, ...rest] = copy
    .archiveHeading(monthName, entries.length)
    .split(" ");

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
      <header className="flex flex-col">
        <p className={tagStyles}>
          {format(monthDate, "y")}{" "}
          <span aria-hidden className="text-rule">
            /
          </span>{" "}
          {monthSubjectsMap[month]}
        </p>
        <motion.h1
          className="font-display wonky mt-4 max-w-[13ch] text-[clamp(3.25rem,10vw,7.5rem)] leading-[0.88] font-semibold tracking-[-0.035em] text-balance"
          style={{ opacity }}
        >
          <span className="text-accent">{lead}</span> {rest.join(" ")}
        </motion.h1>

        {/* A thumb index: every month one click away. */}
        <nav
          aria-label="Months"
          className="-mx-2 mt-8 grid grid-cols-6 sm:flex sm:flex-wrap md:mt-10"
        >
          {Months.map((slug, i) => {
            const date = new Date(2024, i, 1);
            const isActive = slug === month;
            const isCurrent = slug === currentMonth;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                aria-label={`${format(date, "MMMM")}${isCurrent ? `, ${copy.thisMonth}` : ""}`}
                className={cn(
                  buttonStyles,
                  "relative lowercase",
                  isActive && "bg-accent text-paper hover:bg-accent"
                )}
                href={`/${slug}`}
                key={slug}
              >
                {format(date, "MMM")}
                {isCurrent && !isActive ? (
                  <span className="bg-accent absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full" />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </header>

      <motion.div
        className="mt-8 w-full md:mt-12"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.3}
        dragMomentum={false}
        onClickCapture={preventClickAfterDrag}
        onDragEnd={handleDragEnd}
        style={{ opacity, x }}
      >
        <div aria-hidden className="grid grid-cols-7 gap-1.5 pb-3">
          {weekdays.map((weekday) => (
            <span
              className="text-muted text-center font-mono text-xs uppercase md:px-3 md:text-left"
              key={weekday}
            >
              {weekday}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1 md:gap-1.5">
          {days.map((day) => (
            <DayCell day={day} key={day.href} />
          ))}
        </div>
      </motion.div>

      <section aria-labelledby="entries" className="mt-12 md:hidden">
        <h2
          className="font-display wonky text-3xl font-semibold tracking-tight"
          id="entries"
        >
          {copy.entriesHeading(entries.length)}
        </h2>
        <ol className="mt-3 list-none p-0">
          {entries.map((day) => (
            <DayRow day={day} key={day.href} />
          ))}
        </ol>
      </section>
    </>
  );
}

function Liked({ className }: { className?: string }) {
  return (
    <HeartFilledIcon
      aria-hidden
      className={cn("text-accent size-3 shrink-0", className)}
    />
  );
}

function DayCell({ day }: { day: Day }) {
  return (
    <Link
      aria-label={day.label}
      className={cn(
        styles.day,
        day.isToday && styles.today,
        "group focus-visible:outline-accent relative flex h-14 flex-col items-center justify-center focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
        "md:h-auto md:min-h-32 md:items-stretch md:justify-start md:gap-2 md:rounded-lg md:p-3",
        day.isInCurrentMonth
          ? "md:bg-ink/5 md:hover:bg-ink/9"
          : "md:border-rule md:border md:border-dashed",
        day.isToday && "md:bg-accent md:text-paper md:hover:bg-accent"
      )}
      href={day.href}
      onDragStart={preventDragStart}
      prefetch={false}
    >
      <span className="flex items-center justify-between">
        <span
          className={cn(
            "font-display grid size-9 place-items-center rounded-full text-lg leading-none font-semibold tabular-nums md:block md:size-auto md:text-3xl md:tracking-tight",
            day.isInCurrentMonth ? "wonky" : "text-muted font-normal",
            // A soft disc makes each mobile day read as a button.
            day.isInCurrentMonth &&
              !day.isToday &&
              "max-md:bg-ink/6 max-md:group-active:bg-ink/12",
            day.isToday && [
              styles.todayDisc,
              "max-md:bg-accent max-md:text-paper",
            ]
          )}
        >
          {format(day.date, "d")}
        </span>
        {day.isLiked ? (
          <Liked
            className={cn("hidden md:block", day.isToday && "md:text-paper")}
          />
        ) : null}
      </span>
      {day.isLiked ? (
        <Liked className="absolute top-0 right-0 size-2.5 md:hidden" />
      ) : null}
      {day.title ? (
        <span className="font-display hidden text-[0.9375rem] leading-snug text-pretty md:block">
          {day.title}
        </span>
      ) : null}
    </Link>
  );
}

function DayRow({ day }: { day: Day }) {
  return (
    <li className="border-rule border-t first:border-t-0">
      <Link
        className="hover:bg-ink/4 -mx-2 flex items-baseline gap-3 px-2 py-3 transition-colors"
        href={day.href}
        prefetch={false}
      >
        <span
          className={cn(
            "text-muted w-6 shrink-0 font-mono text-sm tabular-nums",
            day.isToday && "text-accent font-semibold"
          )}
        >
          {format(day.date, "dd")}
        </span>
        <span className="font-display flex-1 text-lg leading-snug">
          {day.title ?? copy.untitled}
          {day.isToday ? (
            <span className="text-accent ml-2 font-mono text-xs uppercase">
              {copy.navToday}
            </span>
          ) : null}
        </span>
        {day.isLiked ? (
          <span className="self-center">
            <Liked />
            <span className="sr-only">{copy.like}</span>
          </span>
        ) : null}
      </Link>
    </li>
  );
}
