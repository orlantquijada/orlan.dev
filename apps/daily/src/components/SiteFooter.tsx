import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

// Header, pages and footer share one column, aligned with the entry's poster grid.
export const columnStyles = "mx-auto w-full max-w-[72rem] px-4 lg:px-10";

// "alive" gets the accent; if the line changes, it renders plain.
const [before, after] = copy.footer.split("alive");

export default function SiteFooter() {
  return (
    <footer className={cn(columnStyles, "pt-8 pb-16")}>
      {/* Pages with a numeral rail ([data-rail]) indent it to their content column. */}
      <p className="border-rule font-display text-muted max-w-[24ch] border-t pt-6 text-2xl leading-tight font-medium text-balance lg:[body:has([data-rail])_&]:ml-76">
        {before}
        {after === undefined ? null : (
          <>
            <em className="wonky text-accent">alive</em>
            {after}
          </>
        )}
      </p>
    </footer>
  );
}
