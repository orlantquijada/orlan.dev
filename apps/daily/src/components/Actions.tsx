"use client";

import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartFilledIcon,
  HeartIcon,
  Link2Icon,
} from "@radix-ui/react-icons";
import { format } from "date-fns";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useLikedContext } from "@/hooks/useLikedContext";
import { BASE_URL } from "@/lib/constants";
import type { DailyDate } from "@/lib/like";
import { cn, toDate } from "@/lib/utils";

export const buttonStyles =
  "text-olive-11 hover:text-olive-12 hover:bg-olive-3 focus-visible:outline-olive-8 flex h-11 min-w-11 cursor-pointer whitespace-nowrap items-center justify-center gap-1.5 rounded-md px-1.5 transition-colors focus-visible:outline-2";

const labelStyles =
  "text-xl font-medium tracking-[0.08em] [font-variant-caps:all-small-caps]";

type Props = DailyDate & { prev: DailyDate; next: DailyDate };

export default function Actions({ day, month, prev, next }: Props) {
  const [isLiked, setIsLiked] = useLikedContext();
  const [copied, setCopied] = useState(false);
  const monthName = format(toDate({ day, month }), "LLLL");

  const toggleLiked = () => setIsLiked((liked) => !liked);
  const copyLink = () => {
    navigator.clipboard
      .writeText(`${BASE_URL}/${month}/${day}`)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        // clipboard can reject on denied permission / insecure context
      });
  };

  return (
    <div className="mt-3 flex w-full flex-col items-center sm:mt-5 sm:flex-row sm:justify-between">
      <nav aria-label="Days" className="flex items-center">
        <AdjacentLink date={prev} direction="Previous" />
        <Link
          aria-label={`All of ${monthName}`}
          className={buttonStyles}
          href={`/${month}`}
          title={`All of ${monthName}`}
        >
          <CalendarIcon className="size-4" />
          <span className={labelStyles}>{monthName}</span>
        </Link>
        <AdjacentLink date={next} direction="Next" />
      </nav>

      <div className="flex items-center">
        <button
          aria-pressed={isLiked}
          className={buttonStyles}
          onClick={toggleLiked}
          type="button"
        >
          <motion.span
            animate={isLiked ? { scale: [0.8, 1.3, 1] } : { scale: 1 }}
            className="grid"
            whileTap={{ scale: 0.8 }}
          >
            {isLiked ? (
              <HeartFilledIcon className="text-liked size-[1.125rem]" />
            ) : (
              <HeartIcon className="size-[1.125rem]" />
            )}
          </motion.span>
          <span className={labelStyles}>{isLiked ? "Liked" : "Like"}</span>
        </button>
        <button className={buttonStyles} onClick={copyLink} type="button">
          {copied ? (
            <CheckIcon className="size-[1.125rem]" />
          ) : (
            <Link2Icon className="size-[1.125rem]" />
          )}
          <span className={labelStyles}>{copied ? "Copied" : "Copy link"}</span>
        </button>
        <span className="sr-only" role="status">
          {copied ? "Link copied" : ""}
        </span>
      </div>
    </div>
  );
}

function AdjacentLink({
  date,
  direction,
}: {
  date: DailyDate;
  direction: "Previous" | "Next";
}) {
  const label = `${direction} day, ${format(toDate(date), "LLLL do")}`;
  const isPrevious = direction === "Previous";
  const Icon = isPrevious ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <Link
      aria-label={label}
      className={cn(
        buttonStyles,
        isPrevious ? "pl-0.5" : "flex-row-reverse pr-0.5"
      )}
      href={`/${date.month}/${date.day}`}
      title={label}
    >
      <Icon className="size-4" />
      <span className={labelStyles}>{format(toDate(date), "MMM d")}</span>
    </Link>
  );
}
