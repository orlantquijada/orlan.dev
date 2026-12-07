"use client";

import { CalendarIcon, DotsHorizontalIcon } from "@radix-ui/react-icons";
import { motion } from "motion/react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useLikedContext } from "@/hooks/useLikedContext";
import {
  useIsMinWidthTabDimensions,
  useShowActions,
} from "@/hooks/useShowActions";
import HeartSvg from "@/icons/HeartSvg";
import ShareSvg from "@/icons/ShareSvg";
import { BASE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import styles from "./Actions.module.css";
import { CopiedLinkToast } from "./CopiedLinkToast";

const list = {
  hidden: { height: "var(--icon-button-size)" },
  visible: {
    height: "100%",
    transition: { staggerChildren: 0.125 },
  },
};

export default function Actions({
  day,
  month,
}: {
  day: string;
  month: string;
}) {
  const [open, setOpen] = useState(true);
  const [isLiked, setIsLiked] = useLikedContext();
  const toastRef = useRef<CopiedLinkToast>(null);
  const shouldShow = useShowActions();
  const [isMinTabDimes, loading] = useIsMinWidthTabDimensions();
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, () => {
    if (!isMinTabDimes) {
      setOpen(false);
    }
  });

  useEffect(() => {
    if (!loading) {
      setOpen(isMinTabDimes);
    }
  }, [isMinTabDimes, loading]);
  const toggleOpen = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);
  const copyLink = useCallback(() => {
    navigator.clipboard
      .writeText(`${BASE_URL}/${month}/${day}`)
      .then(() => {
        // biome-ignore lint/suspicious/noUnnecessaryConditions: The clipboard promise may resolve after the toast unmounts.
        toastRef.current?.open();
      })
      .catch(() => {
        // clipboard can reject on denied permission / insecure context;
        // best-effort share, so do not open the success toast on failure
      });
  }, [day, month]);
  const toggleLiked = useCallback(() => {
    setIsLiked((prev) => !prev);
  }, [setIsLiked]);

  if (loading) {
    return null;
  }

  return (
    <>
      <footer
        className={cn(
          styles.footer,
          // The wide fixed box must not swallow clicks on the day nav beneath it.
          "pointer-events-none fixed inset-x-0 bottom-4 mx-auto flex flex-col md:bottom-10"
        )}
      >
        <motion.div
          animate={open ? "visible" : "hidden"}
          className={cn(
            styles.actionsContainer,
            "bg-olive-4 focus-within:bg-olive-4 focus-within:ring-background hover:bg-olive-4 pointer-events-auto flex w-(--icon-button-size) flex-col-reverse items-center justify-start overflow-hidden rounded-lg opacity-100 focus-within:opacity-100 focus-within:ring-2 hover:opacity-100 md:bg-transparent md:opacity-75",
            shouldShow ? "opacity-100 md:opacity-75" : "opacity-0"
          )}
          initial={open ? "visible" : "hidden"}
          ref={ref}
          transition={{ damping: 30, stiffness: 300, type: "spring" }}
          variants={list}
        >
          <FooterButton
            aria-expanded={open}
            aria-label="Actions"
            className="mt-2 mb-1"
            onClick={toggleOpen}
            size="small"
          >
            <IconMotionWrapper>
              <DotsHorizontalIcon className={footerBtnIconStyles()} />
            </IconMotionWrapper>
          </FooterButton>

          {/* A calendar, not a left arrow: the arrow read as "previous day". */}
          <Link
            aria-label="Month archive"
            className={footerButtonStyles({ size: "small" })}
            href={`/${month}`}
          >
            <IconMotionWrapper>
              <CalendarIcon className={footerBtnIconStyles()} />
            </IconMotionWrapper>
          </Link>

          <FooterButton aria-label="Copy link" onClick={copyLink} size="small">
            <IconMotionWrapper>
              <ShareSvg className={footerBtnIconStyles()} />
            </IconMotionWrapper>
          </FooterButton>

          <FooterButton
            aria-label="Like"
            aria-pressed={isLiked}
            className="mt-1"
            onClick={toggleLiked}
            size="small"
          >
            <IconMotionWrapper
              animate={
                isLiked
                  ? {
                      rotate: [0, 25, 0],
                      scale: [0.8, 1.3, 1],
                      transition: { ease: ["easeOut", "easeIn"] },
                    }
                  : {
                      scale: 1,
                    }
              }
            >
              <HeartSvg
                className={footerBtnIconStyles(
                  isLiked ? { className: "text-liked" } : {}
                )}
              />
            </IconMotionWrapper>
          </FooterButton>
        </motion.div>
      </footer>

      <CopiedLinkToast ref={toastRef} />
    </>
  );
}

function footerButtonStyles({
  size = "normal",
  className,
}: {
  size?: "small" | "normal";
  className?: string;
} = {}) {
  return cn(
    styles.footerButton,
    "focus-within:bg-olive-2 hover:bg-olive-2 flex aspect-square w-(--icon-button-size) shrink-0 cursor-pointer items-center justify-center rounded-sm border-none bg-transparent p-0 focus-within:outline-none hover:outline-none",
    size === "small" && "w-[calc(var(--icon-button-size)-0.5rem)]",
    className
  );
}

function footerBtnIconStyles({ className }: { className?: string } = {}) {
  return cn("text-olive-11 size-5 md:size-6", className);
}

function FooterButton({
  size = "normal",
  ...props
}: ComponentProps<typeof motion.button> & { size?: "small" | "normal" }) {
  return (
    <motion.button
      {...props}
      className={footerButtonStyles({ className: props.className, size })}
    />
  );
}

function IconMotionWrapper(props: ComponentProps<typeof motion.div>) {
  return (
    <motion.div
      // animations don't work well with css transitions
      whileTap={{
        scale: 0.8,
        transition: {
          damping: 17,
          stiffness: 400,
          type: "spring",
        },
      }}
      {...props}
      className={cn(
        "grid h-full w-full scale-100 place-items-center",
        props.className
      )}
    />
  );
}
