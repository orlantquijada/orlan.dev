// Centered, so it sits in whichever column the page uses.
export default function SiteFooter() {
  return (
    <footer className="text-olive-11 flex flex-col items-center gap-1 px-4 pb-16 text-center">
      <span aria-hidden className="text-accent text-2xl">
        ❧
      </span>
      <p className="text-lg tracking-[0.1em] [font-variant-caps:all-small-caps]">
        Daily Stoic · 366 meditations
      </p>
    </footer>
  );
}
