"use client";

import {
  CalendarIcon,
  CheckIcon,
  HeartFilledIcon,
  HeartIcon,
  Link2Icon,
} from "@radix-ui/react-icons";
import { format } from "date-fns";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useState } from "react";
import { useLikedContext } from "@/hooks/useLikedContext";
import { BASE_URL } from "@/lib/constants";
import { copy } from "@/lib/copy";
import type { DailyDate } from "@/lib/like";
import { cn, toDate } from "@/lib/utils";

export const buttonStyles =
  "text-ink hover:bg-ink/6 focus-visible:outline-accent flex h-11 min-w-11 cursor-pointer whitespace-nowrap items-center justify-center gap-2 rounded-md px-2 font-mono text-sm transition-colors focus-visible:outline-2";

const shareLabels = {
  done: copy.shareDone,
  failed: copy.copyFailed,
  idle: copy.share,
};

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

// Inactive labels sit just above (idle) or below (done) the clip, so the label
// rolls up on copy and back down on revert. Both stay in the grid, reserving
// the wider width, so nothing beside the button moves.
const rollStyles = {
  done: "translate-y-full",
  idle: "-translate-y-full",
};

export default function Actions({
  className,
  day,
  month,
}: DailyDate & { className: string }) {
  const [isLiked, setIsLiked] = useLikedContext();
  const [shared, setShared] = useState<keyof typeof shareLabels>("idle");
  // Bumped on each click so the pop (and the burst, when liking) replays.
  const [pops, setPops] = useState(0);
  const monthName = format(toDate({ day, month }), "LLLL");

  const toggleLiked = () => {
    setIsLiked((liked) => !liked);
    setPops((n) => n + 1);
  };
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
    <div className={cn("-mx-2 items-center", className)}>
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
        <span className="relative grid">
          <span className={cn("grid", pops && "animate-pop")} key={pops}>
            {isLiked ? (
              <HeartFilledIcon className="text-accent size-[1.125rem]" />
            ) : (
              <HeartIcon className="size-[1.125rem]" />
            )}
          </span>
          {isLiked && pops > 0 && (
            <span aria-hidden className="absolute inset-0" key={pops}>
              {BURST_ANGLES.map((angle) => (
                <span
                  className="animate-burst bg-accent absolute top-1/2 left-1/2 -mt-1 -ml-px h-2 w-0.5 rounded-full"
                  key={angle}
                  style={{ "--angle": `${angle}deg` } as CSSProperties}
                />
              ))}
            </span>
          )}
        </span>
        {copy.like}
      </button>
      <button className={buttonStyles} onClick={copyLink} type="button">
        <span
          className={cn("grid", shared !== "idle" && "animate-pop")}
          key={shared}
        >
          {shared === "done" ? (
            <CheckIcon className="text-accent size-[1.125rem]" />
          ) : (
            <Link2Icon className="size-[1.125rem]" />
          )}
        </span>
        <span aria-hidden className="grid overflow-hidden">
          {(["idle", "done"] as const).map((state) => (
            <span
              className={cn(
                "transition-[opacity,translate] duration-200 ease-out [grid-area:1/1] motion-reduce:transition-none",
                shared !== state && `opacity-0 ${rollStyles[state]}`
              )}
              key={state}
            >
              {shareLabels[state]}
            </span>
          ))}
          {shared === "failed" && (
            <span className="animate-roll-in [grid-area:1/1]">
              {shareLabels.failed}
            </span>
          )}
        </span>
        <span aria-live="polite" className="sr-only">
          {shareLabels[shared]}
        </span>
      </button>
    </div>
  );
}
