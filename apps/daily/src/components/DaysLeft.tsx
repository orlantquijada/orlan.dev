"use client";

import { TZDate } from "@date-fns/tz";
import { differenceInCalendarDays, endOfYear } from "date-fns";
import { useSyncExternalStore } from "react";

const subscribeNever = () => () => undefined;

function getDaysLeft() {
  const now = new TZDate(new Date(), "Asia/Manila");
  const n = differenceInCalendarDays(endOfYear(now), now);
  if (n === 0) {
    return "Last day of the year";
  }
  return `${n} ${n === 1 ? "day" : "days"} left this year`;
}

// Client only: pages are prerendered, so a build-time count would be stale.
export default function DaysLeft() {
  const text = useSyncExternalStore(subscribeNever, getDaysLeft, () => null);
  return <p className="text-olive-11 min-h-[1lh] w-full text-base">{text}</p>;
}
