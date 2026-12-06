import * as PopoverPrimitive from "@radix-ui/react-popover";
import { transitions } from "@repo/utils";
import type { Variants } from "motion/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { RefObject } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { buttonStyles } from "../Button";
import { MenuPanel } from "./MenuPanel";
import styles from "./styles.module.css";

const panelVariants: Variants = {
	closed: {
		opacity: 0,
		scale: 0.95,
	},
	open: {
		opacity: 1,
		scale: 1,
	},
};

const buttonVariants: Variants = {
	closed: {
		x: 0,
		y: 0,
	},
	open: {
		x: "-20%",
		y: "45%",
	},
};

export function Menu() {
	const [open, setOpen] = useState(false);
	const containerRef = useRef<HTMLElement>(null);
	const handleNavigate = useCallback(() => setOpen(false), []);
	const shouldReduceMotion = useReducedMotion();

	return (
		<MotionConfig
			reducedMotion={shouldReduceMotion ? "always" : "never"}
			transition={transitions.punchy}
		>
			<PopoverPrimitive.Root onOpenChange={setOpen} open={open}>
				<div className="relative ml-auto flex">
					<PopoverPrimitive.Trigger asChild>
						<motion.button
							animate={open ? "open" : "closed"}
							className={twMerge(
								buttonStyles({
									className: "z-10 flex h-auto items-center gap-3",
									motionSafe: false,
									withAnimations: false,
								})
							)}
							initial="closed"
							style={{
								background: "none",
								border: "none",
								boxShadow: "none",
							}}
							variants={buttonVariants}
						>
							<MenuIcon />
							{/* Desktop shows the page links inline, so the menu only adds
							    contact links and the theme toggle there. */}
							{open ? (
								"Close"
							) : (
								<>
									<span className="md:hidden">Menu</span>
									<span className="hidden md:inline">Contact</span>
								</>
							)}
						</motion.button>
					</PopoverPrimitive.Trigger>
					<PopoverPrimitive.Anchor asChild>
						<div
							className="absolute -inset-px"
							id="portal-container"
							ref={containerRef as RefObject<HTMLDivElement>}
						/>
					</PopoverPrimitive.Anchor>
				</div>

				<AnimatePresence>
					{open && (
						<PopoverPrimitive.Portal
							container={containerRef.current}
							forceMount
							key="portal"
						>
							<PopoverPrimitive.Content
								align="end"
								// 40 = button height
								asChild
								sideOffset={-40}
							>
								<motion.div
									animate="open"
									className={`${styles.menuContent} border-gray7 bg-gray1 dark:border-gray6 dark:bg-gray-a3 max-h-[80vh] overflow-hidden rounded-lg border p-8 pb-0 shadow-sm dark:backdrop-blur-md dark:backdrop-brightness-75`}
									exit="closed"
									initial="closed"
									style={{
										transformOrigin:
											"var(--radix-popover-content-transform-origin)",
									}}
									transition={{
										duration: 0.2,
										type: "tween",
									}}
									variants={panelVariants}
								>
									<MenuPanel onNavigate={handleNavigate} />
								</motion.div>
							</PopoverPrimitive.Content>
						</PopoverPrimitive.Portal>
					)}
				</AnimatePresence>
			</PopoverPrimitive.Root>
		</MotionConfig>
	);
}

function getLineMotionProps(direction: -1 | 1) {
	return {
		variants: {
			closed: {
				rotate: 0,
				y: 0,
			},
			open: {
				rotate: 45 * direction,
				y: 4 * direction,
			},
		},
	};
}

function MenuIcon() {
	const [topLineMotionProps, bottomLineMotionProps] = useMemo(
		() => [getLineMotionProps(1), getLineMotionProps(-1)],
		[]
	);

	return (
		<svg
			className="stroke-gray10 h-[1em] w-[1em] md:hidden"
			viewBox="0 0 24 24"
		>
			<title>Menu Icon</title>
			<motion.path
				d="M1 8H23"
				strokeLinecap="round"
				strokeWidth="2"
				{...topLineMotionProps}
			/>
			<motion.path
				d="M1 16H23"
				strokeLinecap="round"
				strokeWidth="2"
				{...bottomLineMotionProps}
			/>
		</svg>
	);
}
