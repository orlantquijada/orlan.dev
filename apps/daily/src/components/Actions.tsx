"use client";

import {
  CalendarIcon,
  CheckIcon,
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
import { copy } from "@/lib/copy";
import type { DailyDate } from "@/lib/like";
import { toDate } from "@/lib/utils";

export const buttonStyles =
  "text-ink hover:bg-ink/6 focus-visible:outline-accent flex h-11 min-w-11 cursor-pointer whitespace-nowrap items-center justify-center gap-2 rounded-md px-2 font-mono text-sm transition-colors focus-visible:outline-2";

const shareLabels = {
  done: copy.shareDone,
  failed: copy.copyFailed,
  idle: copy.share,
};

export default function Actions({ day, month }: DailyDate) {
  const [isLiked, setIsLiked] = useLikedContext();
  const [shared, setShared] = useState<keyof typeof shareLabels>("idle");
  const monthName = format(toDate({ day, month }), "LLLL");

  const toggleLiked = () => setIsLiked((liked) => !liked);
  const copyLink = () => {
    navigator.clipboard
      .writeText(`${BASE_URL}/${month}/${day}`)
      // clipboard can reject on denied permission / insecure context
      .then(
        () => setShared("done"),
        () => setShared("failed")
      )
      .finally(() => setTimeout(() => setShared("idle"), 2500));
  };

  return (
    <div className="-mx-2 mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4">
      <Link
        aria-label={copy.monthLink(monthName)}
        className={buttonStyles}
        href={`/${month}`}
        title={copy.monthLink(monthName)}
      >
        <CalendarIcon className="size-4" />
        {monthName}
      </Link>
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
            <HeartFilledIcon className="text-accent size-[1.125rem]" />
          ) : (
            <HeartIcon className="size-[1.125rem]" />
          )}
        </motion.span>
        {copy.like}
      </button>
      <button className={buttonStyles} onClick={copyLink} type="button">
        {shared === "done" ? (
          <CheckIcon className="text-accent size-[1.125rem]" />
        ) : (
          <Link2Icon className="size-[1.125rem]" />
        )}
        <span aria-live="polite">{shareLabels[shared]}</span>
      </button>
    </div>
  );
}
