"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// ArrowLeft / ArrowRight turn to the previous / next day.
export default function DayKeys({
  prev,
  next,
}: {
  prev: string;
  next: string;
}) {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        target?.closest("input, textarea, select, [contenteditable]")
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        router.push(prev);
      } else if (event.key === "ArrowRight") {
        router.push(next);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, prev, next]);

  return null;
}
