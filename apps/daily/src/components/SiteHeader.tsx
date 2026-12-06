"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { getDailyDateToday } from "@/lib/utils";

const linkStyles =
  "text-olive-11 hover:text-olive-12 focus-visible:outline-olive-8 -mx-2 flex h-11 items-center px-2 text-lg tracking-[0.12em] transition-colors [font-variant-caps:all-small-caps] focus-visible:outline-2";

const subscribeNever = () => () => undefined;

// Client only: entries are prerendered, so a build-time "today" would be stale.
function useTodayPath() {
  return useSyncExternalStore(
    subscribeNever,
    () => {
      const { day, month } = getDailyDateToday();
      return `/${month}/${day}`;
    },
    () => null
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const todayPath = useTodayPath();
  const isToday = pathname === "/" || pathname === todayPath;

  return (
    <header className="bg-background relative z-10">
      <div className="mx-auto flex h-12 max-w-[56rem] items-center justify-between px-4">
        <Link className={linkStyles} href="/">
          Daily Stoic
        </Link>
        {isToday ? null : (
          <Link className={linkStyles} href="/">
            Today
          </Link>
        )}
      </div>
    </header>
  );
}
