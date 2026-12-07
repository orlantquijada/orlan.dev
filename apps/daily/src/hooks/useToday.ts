import { TZDate } from "@date-fns/tz";
import { differenceInCalendarDays, endOfYear } from "date-fns";
import { useSyncExternalStore } from "react";
import { getDailyDateToday } from "@/lib/utils";

const subscribeNever = () => () => undefined;

// Client only: pages are prerendered, so a build-time "today" would be stale.
function useClientValue<T>(getValue: () => T) {
  return useSyncExternalStore<T | null>(subscribeNever, getValue, () => null);
}

function getTodayKey() {
  const { day, month } = getDailyDateToday();
  return `${month}/${day}`;
}

function getDaysLeft() {
  const now = new TZDate(new Date(), "Asia/Manila");
  return differenceInCalendarDays(endOfYear(now), now);
}

// Today's entry path in Manila, e.g. "december/7".
export function useTodayKey() {
  return useClientValue(getTodayKey);
}

// Days after today until Dec 31 in Manila; 0 on Dec 31.
export function useDaysLeft() {
  return useClientValue(getDaysLeft);
}
