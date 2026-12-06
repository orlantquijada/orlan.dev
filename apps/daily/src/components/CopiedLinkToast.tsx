"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Ref } from "react";
import { useImperativeHandle, useState } from "react";
import styles from "./CopiedLinkToast.module.css";

type CopiedLinkToastActions = {
  open: () => void;
};

const TOAST_DURATION = 2000;

type CopiedLinkToastProps = {
  ref?: Ref<CopiedLinkToastActions>;
};

export type CopiedLinkToast = CopiedLinkToastActions;
export function CopiedLinkToast({ ref }: CopiedLinkToastProps) {
  const [open, setOpen] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      open() {
        setOpen(true);

        setTimeout(() => {
          setOpen(false);
        }, TOAST_DURATION);
      },
    }),
    []
  );

  return (
    <AnimatePresence mode="wait">
      {open ? (
        <motion.div
          animate="show"
          className={`${styles.container} border-olive-6 bg-olive-4 text-olive-11 fixed inset-x-0 top-(--header-height) z-999 mx-auto flex items-center justify-center rounded-lg border p-3`}
          exit="hide"
          initial="hide"
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          variants={variants}
        >
          Link Copied
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
CopiedLinkToast.displayName = "CopiedLinkToast";

const variants = {
  hide: { opacity: 0, y: "-30%" },
  show: { opacity: 1, y: 0 },
};
