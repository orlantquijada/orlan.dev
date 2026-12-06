import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";

// Every day in the weeks that cover `month`, padded to whole weeks.
export function getMonthDays(month: Date) {
  return eachDayOfInterval({
    end: endOfWeek(endOfMonth(month)),
    start: startOfWeek(startOfMonth(month)),
  }).map((date) => ({ date, isInCurrentMonth: isSameMonth(date, month) }));
}
