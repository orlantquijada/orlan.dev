"use client";

import type { Variants } from "motion/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import type { ComponentProps, Dispatch, SetStateAction } from "react";
import { useEffect } from "react";
import type { Fetcher } from "swr";
import useSWR from "swr";
import type { Daily, DailyDate } from "@/lib/like";
import { monthSchema } from "@/lib/like";
import { stripMarkdown } from "@/lib/utils";
import styles from "./PreviewToast.module.css";

const variants: Variants = {
  hide: { opacity: 0, y: "30%" },
  show: { opacity: 1, y: 0 },
};

export default function PreviewToast({
  selectedDate,
  setSelectedDate,
}: {
  selectedDate: Date | undefined;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
}) {
  const month = selectedDate
    ? monthSchema.options[selectedDate.getMonth()]
    : undefined;
  const day = selectedDate ? selectedDate.getDate() : undefined;

  const { data: daily, error } = useSWR(
    selectedDate ? { day, month } : null,
    fetcher
  );

  useEffect(() => {
    function hideOnEsc(event: KeyboardEvent) {
      if (event.code === "Escape") {
        setSelectedDate(undefined);
      }
    }

    window.addEventListener("keydown", hideOnEsc);

    return () => window.removeEventListener("keydown", hideOnEsc);
  }, [setSelectedDate]);

  const loading = !(daily || error);

  return (
    <AnimatePresence mode="wait">
      {selectedDate ? (
        <motion.div
          animate="show"
          className="border-olive-6 bg-olive-1 fixed inset-x-0 bottom-(--content-padding-y) z-10 mx-auto flex h-(--toast-height) w-[calc(100%-var(--viewport-padding))] max-w-[calc(var(--content-max-width)-var(--viewport-padding))] items-center justify-between gap-4 rounded-lg border p-3"
          exit="hide"
          initial="hide"
          key={selectedDate.toString()}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          variants={variants}
        >
          {loading ? (
            <div className={styles.loadingTitleSkeleton} />
          ) : (
            <Title>{daily?.title ?? "No content yet!"}</Title>
          )}

          {daily ? (
            <Link
              className="text-olive-11 hover:bg-olive-3 focus:bg-olive-3 focus:ring-olive-7 grid h-full place-items-center rounded-sm bg-transparent px-2 text-base transition-[box-shadow,background-color] focus:ring-2 focus:ring-offset-2 focus:outline-none md:px-3 md:text-lg"
              href={`/${month}/${day}`}
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              View
            </Link>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Title(props: ComponentProps<"span">) {
  return (
    <span
      {...props}
      className="text-olive-11 block truncate text-base font-bold md:text-lg"
    />
  );
}

//////////////////////////////////////////////////////////////////

const fetcher: Fetcher<Daily, DailyDate> = async ({ day, month }) => {
  const res = await fetch(`api/${month}/${day}`);

  if (!res.ok) {
    const error: Error & { info: unknown; status: number } = {
      ...new Error("An error occurred while fetching the data."),
      info: await res.json(),
      status: res.status,
    };
    throw error;
  }

  const { title, ...props } = (await res.json()) as Daily;

  const strippedTitle = await stripMarkdown(title);

  return { ...props, title: strippedTitle.toString() };
};
