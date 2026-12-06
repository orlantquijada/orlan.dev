import { Banner } from "components";
import type { Variants } from "motion/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import type { CSS } from "styled";
import { css } from "styled/css";

const variants: Variants = {
  hidden: {
    height: 0,
    opacity: 0,
  },
  visible: {
    height: "auto",
    opacity: 1,
    transition: { delay: 0.5 },
  },
};

export default function WIPBanner({ css: cssProp }: { css?: CSS }) {
  const [open, setOpen] = useState(true);
  const closeBanner = useCallback(() => setOpen(false), []);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          animate="visible"
          exit="hidden"
          initial="hidden"
          key="banner"
          layout
          style={{ overflow: "hidden", transformOrigin: "top" }}
          variants={variants}
        >
          <Banner.Container className={css(cssProp)}>
            <Banner.Tag>In Progress</Banner.Tag>
            <Banner.Title>
              Hey There! This page is actively being iterated on.
            </Banner.Title>
            <Banner.Close onClick={closeBanner}>Close</Banner.Close>
          </Banner.Container>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
