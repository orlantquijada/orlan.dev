"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { cn, getDailyDateToday } from "@/lib/utils";

const linkStyles =
  "text-olive-12 hover:text-olive-11 focus-visible:outline-olive-8 -mx-2 flex h-11 items-center px-2 text-xl font-medium tracking-[0.1em] transition-colors [font-variant-caps:all-small-caps] focus-visible:outline-2";

const subscribeNever = () => () => undefined;

// Client only: entries are prerendered, so a build-time "today" would be stale.
function useToday() {
  return useSyncExternalStore<string | null>(
    subscribeNever,
    getTodayKey,
    () => null
  );
}

function getTodayKey() {
  const { day, month } = getDailyDateToday();
  return `${month}/${day}`;
}

export default function SiteHeader() {
  const pathname = usePathname();
  const today = useToday();
  const isToday = pathname === "/" || pathname === `/${today}`;
  const todayMonth = today?.split("/")[0];
  // Month pages are one segment; they use the wider calendar column.
  const isMonthPage = pathname.lastIndexOf("/") === 0 && pathname !== "/";

  return (
    <header className="bg-background relative z-10">
      <div
        className={cn(
          "mx-auto flex h-12 max-w-[650px] items-center justify-between px-4",
          isMonthPage && "md:max-w-[56rem]"
        )}
      >
        <Link className={linkStyles} href="/">
          Daily Stoic
        </Link>
        <nav aria-label="Site" className="flex gap-6">
          {todayMonth ? (
            <Link
              aria-current={pathname === `/${todayMonth}` ? "page" : undefined}
              className={linkStyles}
              href={`/${todayMonth}`}
            >
              Archive
            </Link>
          ) : null}
          {isToday ? null : (
            <Link className={linkStyles} href="/">
              Today
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
