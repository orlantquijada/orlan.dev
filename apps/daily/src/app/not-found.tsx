import Link from "next/link";
import { columnStyles } from "@/components/SiteFooter";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

// Set like an entry: a day numeral that can't exist, then the punchline.
export default function NotFound() {
  return (
    <main
      className={cn(
        columnStyles,
        "grid content-start gap-y-10 pt-[clamp(1.5rem,6vw,4.5rem)] pb-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-16"
      )}
      data-rail
    >
      <div>
        <p
          aria-hidden
          className="text-accent font-display wonky text-[clamp(8.5rem,22vw,13rem)] leading-[0.8] font-semibold tracking-tight tabular-nums"
        >
          {copy.notFoundDay}
        </p>
        <p className="text-muted mt-3 font-mono text-sm tracking-wide uppercase md:mt-5">
          {copy.notFoundTag}
        </p>
      </div>
      <div>
        <h1 className="font-display wonky max-w-[14ch] text-[clamp(2.75rem,7vw,5rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-balance">
          {copy.notFoundTitle}
        </h1>
        <p className="font-display text-muted mt-5 text-2xl">
          {copy.notFoundBody}
        </p>
        <Link
          className="text-accent decoration-accent/40 hover:decoration-accent mt-8 flex min-h-11 w-fit items-center font-mono text-sm underline underline-offset-4"
          href="/"
        >
          {copy.notFoundLink} →
        </Link>
      </div>
    </main>
  );
}
