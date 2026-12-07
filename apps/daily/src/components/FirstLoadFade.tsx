"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Set after the first page mounts. Later client navigations crossfade with a
// view transition, so the slow 1s page fade only plays on a full page load.
let hasMounted = false;

export default function FirstLoadFade({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [fade] = useState(() => !hasMounted);
  useEffect(() => {
    hasMounted = true;
  }, []);

  return (
    <div className={cn(className, fade && "animate-[fade-in_1s_both]")}>
      {children}
    </div>
  );
}
