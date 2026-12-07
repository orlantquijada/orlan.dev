"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDaysLeft, useTodayKey } from "@/hooks/useToday";
import { accentStyle } from "@/lib/accents";
import { copy } from "@/lib/copy";
import { isValidMonth } from "@/lib/like";
import { cn } from "@/lib/utils";
import { columnStyles } from "./SiteFooter";

const linkStyles =
  "text-muted hover:text-ink aria-[current=page]:text-ink aria-[current=page]:decoration-accent focus-visible:outline-accent -mx-2 flex h-11 items-center px-2 font-mono text-sm lowercase decoration-2 underline-offset-[6px] transition-colors aria-[current=page]:underline focus-visible:outline-2";

// The month accent applies page-wide: month pages and entries use their own
// month (from the path, so drag-swiped months update too), others `fallback`.
export function AccentFrame({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback: string;
}) {
  const [, segment] = usePathname().split("/");
  const month = isValidMonth(segment) ? segment : fallback;
  return (
    <div className="contents" style={accentStyle(month)}>
      {children}
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const today = useTodayKey();
  const daysLeft = useDaysLeft();
  const isToday = pathname === "/" || pathname === `/${today}`;
  const todayMonth = today?.split("/")[0];

  return (
    <header className="bg-paper relative z-10">
      <div
        className={cn(columnStyles, "flex items-start justify-between py-1")}
      >
        <div className="flex flex-wrap items-baseline gap-x-5 max-sm:flex-col">
          <Link
            className="font-display wonky focus-visible:outline-accent flex h-11 items-center text-xl font-semibold tracking-tight focus-visible:outline-2 max-sm:h-auto max-sm:pt-2.5"
            href="/"
          >
            {copy.wordmark}
            <span aria-hidden className="text-accent">
              .
            </span>
          </Link>
          {/* Reserves its line before hydration, so nothing jumps. */}
          <p className="text-muted flex items-center gap-2 font-mono text-xs">
            {daysLeft === null ? (
              " "
            ) : (
              <>
                <span aria-hidden className="bg-accent size-1.5 rounded-full" />
                {daysLeft === 0 ? copy.lastDay : copy.daysLeft(daysLeft)}
              </>
            )}
          </p>
        </div>
        <nav aria-label="Site" className="flex gap-5">
          {todayMonth ? (
            <Link
              aria-current={pathname === `/${todayMonth}` ? "page" : undefined}
              className={linkStyles}
              href={`/${todayMonth}`}
            >
              {copy.navArchive}
            </Link>
          ) : null}
          {isToday ? null : (
            <Link className={linkStyles} href="/">
              {copy.navToday}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
