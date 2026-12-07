"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import { format, isSameDay, isThisMonth } from "date-fns";
import type { MotionValue, PanInfo } from "motion/react";
import { motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dispatch, DragEvent, SetStateAction } from "react";
import { useCallback, useState, ViewTransition } from "react";
import {
  Root as CalendarRoot,
  useCalendarContext,
} from "@/components/Calendar";
import UTurnLeftIcon from "@/icons/UTurnLeftIcon";
import type { Titles } from "@/lib/content";
import type { Month } from "@/lib/like";
import { monthSchema, monthSubjectsMap } from "@/lib/like";
import { cn } from "@/lib/utils";
import styles from "./DailyCalendar.module.css";
import PreviewToast from "./PreviewToast";

const Months = monthSchema.options;
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NAVIGATION_OFFSET = 100;
const calendarButtonClassName =
  "flex size-8 cursor-pointer items-center justify-center rounded-sm border-none bg-none text-olive-11 transition-shadow focus-within:outline-none focus-within:ring-2 focus-within:ring-olive-7 hover:text-olive-12 active:outline-none active:ring-2 active:ring-olive-7 [&_span]:flex [&_span]:items-center [&_span]:justify-center";

export function getPreviousMonth(month: Month) {
  const i = Months.indexOf(month);
  return Months[(i - 1 + Months.length) % Months.length];
}

export function getNextMonth(month: Month) {
  const i = Months.indexOf(month);
  return Months[(i + 1) % Months.length];
}

export function getMonthToday() {
  return Months[new Date().getMonth()];
}

function monthToDate(month: Month) {
  return new Date(new Date().getFullYear(), Months.indexOf(month), 1);
}

export default function DailyCalendar({ titles }: { titles: Titles }) {
  const pathname = usePathname();
  const month = pathname.slice(1) as Month;

  const currentMonthDate = monthToDate(month);
  const [selectedDate, setSelectedDate] = useState<Date>();

  const previousMonth = getPreviousMonth(month);
  const nextMonth = getNextMonth(month);

  const x = useMotionValue(0);
  const opacity = useTransform(
    x,
    [-NAVIGATION_OFFSET, 0, NAVIGATION_OFFSET],
    [0.1, 1, 0.1]
  );
  const goToNextMonth = useCallback(() => {
    window.history.pushState(null, "", `/${nextMonth}`);
  }, [nextMonth]);
  const goToPreviousMonth = useCallback(() => {
    window.history.pushState(null, "", `/${previousMonth}`);
  }, [previousMonth]);

  return (
    <>
      <CalendarRoot value={currentMonthDate}>
        <header className="flex w-full items-center md:justify-between">
          <h1 className="text-base md:text-xl lg:text-2xl">
            {format(currentMonthDate, "MMM y")}
          </h1>

          <motion.h2
            className="text-olive-11 ml-2.5 text-base italic md:ml-[initial] md:text-xl lg:text-2xl"
            style={{ opacity }}
          >
            {monthSubjectsMap[month]}
          </motion.h2>

          <div className="ml-auto flex md:ml-[initial]">
            {!isThisMonth(currentMonthDate) && (
              <Link
                className={calendarButtonClassName}
                href={`/${getMonthToday()}`}
              >
                <span>
                  <UTurnLeftIcon />
                </span>
              </Link>
            )}

            <Link
              className={calendarButtonClassName}
              href={`/${previousMonth}`}
            >
              <span>
                <ChevronLeftIcon />
              </span>
            </Link>

            <Link className={calendarButtonClassName} href={`/${nextMonth}`}>
              <span>
                <ChevronRightIcon />
              </span>
            </Link>
          </div>
        </header>

        <nav
          aria-label="Months"
          className="-mt-2 grid w-full grid-cols-6 gap-1 md:grid-cols-12"
        >
          {Months.map((slug, i) => {
            const isActive = slug === month;
            const pill = (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "focus-visible:outline-olive-7 flex h-11 items-center justify-center rounded-sm text-base transition-colors focus-visible:outline-2",
                  isActive
                    ? "bg-olive-12 text-olive-1"
                    : "text-olive-11 hover:bg-olive-3 hover:text-olive-12"
                )}
                href={`/${slug}`}
                key={slug}
              >
                {format(new Date(2024, i, 1), "MMM")}
              </Link>
            );
            // One shared name, so the filled pill slides to the new month
            // while the rest of the page crossfades.
            return isActive ? (
              <ViewTransition key={slug} name="month-pill">
                {pill}
              </ViewTransition>
            ) : (
              pill
            );
          })}
        </nav>

        <div className="flex w-full flex-col gap-4">
          <div className="grid grid-cols-7">
            {weekdays.map((weekday) => (
              <span
                className="text-olive-11 text-center text-base md:text-left"
                key={weekday}
              >
                {weekday}
              </span>
            ))}
          </div>

          <Days
            month={month}
            next={goToNextMonth}
            opacity={opacity}
            prev={goToPreviousMonth}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            titles={titles}
            x={x}
          />
        </div>
      </CalendarRoot>
      <PreviewToast
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
      />
    </>
  );
}

function Days({
  month,
  titles,
  selectedDate,
  setSelectedDate,
  next,
  prev,
  opacity,
  x,
}: {
  month: Month;
  titles: Titles;
  next: () => void;
  prev: () => void;
  selectedDate: Date | undefined;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
  x: MotionValue<number>;
  opacity: MotionValue<number>;
}) {
  const { days } = useCalendarContext();
  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const offset = info.offset.x;

      if (offset > NAVIGATION_OFFSET) {
        prev();
      } else if (offset < -NAVIGATION_OFFSET) {
        next();
      }
    },
    [next, prev]
  );

  return (
    <motion.div
      className="pb-20"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.3}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      style={{ opacity, x }}
    >
      <div className="md:border-olive-3 grid grid-cols-7 md:border">
        {days.map(({ date, isInCurrentMonth, isToday }) => (
          <DayButton
            date={date}
            isInCurrentMonth={isInCurrentMonth}
            isSelected={Boolean(selectedDate && isSameDay(date, selectedDate))}
            isToday={isToday}
            key={date.toString()}
            setSelectedDate={setSelectedDate}
            title={
              isInCurrentMonth
                ? titles[month]?.[String(date.getDate())]
                : undefined
            }
          />
        ))}
      </div>
    </motion.div>
  );
}

function preventDragStart(event: DragEvent<HTMLButtonElement>) {
  event.preventDefault();
}

function DayButton({
  date,
  isInCurrentMonth,
  isSelected,
  isToday,
  setSelectedDate,
  title,
}: {
  title: string | undefined;
  date: Date;
  isInCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
}) {
  const handleClick = useCallback(
    () => setSelectedDate(date),
    [date, setSelectedDate]
  );

  return (
    <button
      className={cn(
        styles.day,
        "border-t-olive-3 bg-background text-foreground hover:bg-olive-2 focus:outline-olive-7 md:border-olive-3 grid h-16 cursor-pointer place-items-center border-t p-4 text-base leading-none transition-colors duration-75 md:h-25 md:place-items-start md:border lg:h-auto lg:min-h-28 lg:content-start lg:gap-2 lg:p-3 lg:text-left",
        // Today gets the ink disc behind its number.
        isToday &&
          "before:bg-olive-12 relative before:absolute before:size-[2em] before:rounded-full md:before:top-[0.5em] md:before:left-[0.5em] lg:before:top-[0.25em] lg:before:left-[0.05em]",
        isSelected && "underline",
        !isInCurrentMonth && "text-olive-8"
      )}
      onClick={handleClick}
      onDragStart={preventDragStart}
      type="button"
    >
      <span className={cn("z-10", isToday && "text-olive-1")}>
        {format(date, "d")}
      </span>
      {title ? (
        <span className="text-olive-11 hidden text-sm leading-snug text-pretty lg:block">
          {title}
        </span>
      ) : null}
    </button>
  );
}
