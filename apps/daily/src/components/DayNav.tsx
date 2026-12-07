"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Direction } from "@/lib/motion";
import { keyDirection, swipeDirection } from "@/lib/motion";

const SHIFT_PX = 24;
const EXIT_MS = 110;
const ENTER_MS = 140;

// Set by the outgoing page, read by the incoming one so it enters from the
// side the reader is travelling towards.
let entering: Direction | null = null;

const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  children: ReactNode;
  next: string;
  prev: string;
};

// Arrow keys, horizontal swipes and the prev/next links all turn the page
// with a short directional slide.
export default function DayNav({ children, next, prev }: Props) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);

  const go = (direction: Direction) => {
    const el = ref.current;
    if (!el || leaving.current) {
      return;
    }
    leaving.current = true;
    const href = direction === "next" ? next : prev;
    if (reducedMotion()) {
      router.push(href);
      return;
    }
    entering = direction;
    const x = direction === "next" ? -SHIFT_PX : SHIFT_PX;
    el.animate([{ opacity: 0, transform: `translateX(${x}px)` }], {
      duration: EXIT_MS,
      easing: "ease-in",
      fill: "forwards",
    }).finished.then(() => router.push(href));
  };

  useLayoutEffect(() => {
    const direction = entering;
    entering = null;
    if (!direction || reducedMotion()) {
      return;
    }
    const x = direction === "next" ? SHIFT_PX : -SHIFT_PX;
    ref.current?.animate(
      [{ opacity: 0, transform: `translateX(${x}px)` }, {}],
      { duration: ENTER_MS, easing: "ease-out" }
    );
  }, []);

  useEffect(() => {
    router.prefetch(prev);
    router.prefetch(next);
  }, [router, prev, next]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const direction = keyDirection(event);
      if (direction) {
        event.preventDefault();
        go(direction);
      }
    };
    let start: { x: number; y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      const [touch] = event.touches;
      start =
        event.touches.length === 1
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const [touch] = event.changedTouches;
      const direction =
        start &&
        swipeDirection(
          start,
          { x: touch.clientX, y: touch.clientY },
          window.innerWidth
        );
      start = null;
      if (direction) {
        go(direction);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  });

  // Capture runs before next/link's own click handler, which then sees
  // defaultPrevented and stands down.
  const onClickCapture = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a[rel=next], a[rel=prev]");
    if (
      !link ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    go(link.getAttribute("rel") as Direction);
  };

  return (
    <div onClickCapture={onClickCapture} ref={ref}>
      {children}
    </div>
  );
}
