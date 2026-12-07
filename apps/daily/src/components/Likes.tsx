"use client";

import { HeartFilledIcon } from "@radix-ui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Like } from "@/hooks/useLikes";
import { useLikes } from "@/hooks/useLikes";
import { copy } from "@/lib/copy";
import type { Month } from "@/lib/like";
import styles from "./Likes.module.css";

export function Likes() {
  const pathname = usePathname();
  const month = pathname.slice(1) as Month;
  const likes = useLikes(month);

  if (!likes) {
    return null;
  }

  const sortedLikes = likes.toSorted(
    (current, next) => Number(current.day) - Number(next.day)
  );

  return (
    <AnimatePresence mode="popLayout">
      <motion.section
        animate={{ opacity: 1 }}
        className="mt-16 md:mt-20"
        exit={{ opacity: 0 }}
        initial={{ opacity: 0 }}
        key={month}
      >
        <h2 className="font-display wonky flex items-center gap-3 text-3xl font-semibold tracking-tight md:text-4xl">
          {copy.likedHeading}
          <HeartFilledIcon aria-hidden className="text-accent size-5" />
        </h2>

        {sortedLikes.length ? (
          <ol className="mt-4 list-none p-0">
            {sortedLikes.map((like) => (
              <Card key={`${like.month}/${like.day}`} like={like} />
            ))}
          </ol>
        ) : (
          <p className="text-muted mt-3 font-mono text-sm">{copy.likedEmpty}</p>
        )}
      </motion.section>
    </AnimatePresence>
  );
}

function Card({ like }: { like: Like }) {
  return (
    <li className="border-rule border-t">
      <Link
        className={`${styles.likeContainer} group hover:bg-ink/4 -mx-2 grid items-baseline gap-x-6 gap-y-1 px-2 py-4 transition-colors`}
        href={`/${like.month}/${like.day}`}
      >
        <span
          className="text-accent font-mono text-sm uppercase"
          style={{ gridArea: "date" }}
        >
          {like.month.slice(0, 3)} {like.day.padStart(2, "0")}
        </span>
        <p
          className="font-display text-lg leading-snug font-semibold text-pretty md:text-xl"
          style={{ gridArea: "title" }}
        >
          {like.title}
        </p>
        <span
          className="text-muted font-mono text-sm md:text-right"
          style={{ gridArea: "author" }}
        >
          {like.author}
        </span>
      </Link>
    </li>
  );
}
