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
  "text-olive-11 hover:text-olive-12 hover:bg-olive-3 focus-visible:outline-olive-8 flex h-10 min-w-10 cursor-pointer whitespace-nowrap items-center justify-center gap-1.5 rounded-md px-1.5 transition-colors focus-visible:outline-2";

const labelStyles = "tracking-[0.08em] [font-variant-caps:all-small-caps]";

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
    <nav
      aria-label="Entry"
      className="mt-3 flex items-center text-base sm:mt-4 sm:text-lg"
    >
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

      <span aria-hidden className="bg-olive-6 mx-1 h-4 w-px sm:mx-3" />

      <button
        aria-label={isLiked ? "Unlike" : "Like"}
        aria-pressed={isLiked}
        className={buttonStyles}
        onClick={toggleLiked}
        title={isLiked ? "Unlike" : "Like"}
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
      </button>
      <button
        aria-label="Copy link"
        className={buttonStyles}
        onClick={copyLink}
        title={copied ? "Link copied" : "Copy link"}
        type="button"
      >
        {copied ? (
          <CheckIcon className="size-[1.125rem]" />
        ) : (
          <Link2Icon className="size-[1.125rem]" />
        )}
        <span className={cn(labelStyles, "hidden sm:inline")}>
          {copied ? "Copied" : "Copy link"}
        </span>
      </button>
      <span className="sr-only" role="status">
        {copied ? "Link copied" : ""}
      </span>
    </nav>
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
