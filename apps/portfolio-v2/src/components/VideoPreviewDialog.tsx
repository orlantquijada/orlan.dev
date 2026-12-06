import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as HoverCard from "@radix-ui/react-hover-card";
import { transitions } from "@repo/utils";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useVideoControls } from "@/hooks/useVideoControls";
import Close from "@/icons/cross.svg?react";
import Pause from "@/icons/pause-big.svg?react";
import PlaySmall from "@/icons/play.svg?react";
import Play from "@/icons/play-big.svg?react";
import { cn } from "@/lib/general";
import { buttonStyles } from "./Button";
import styles from "./VideoPreviewDialog.module.css";

type Props = {
	children: ReactNode;
} & VideoProps;

const btnClassName = twMerge(
	buttonStyles({
		className:
			"inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 leading-4.5 align-middle",
		translucent: true,
	})
);

export default function VideoPreviewDialog({
	children,
	poster,
	src,
	type,
}: Props) {
	const [open, setOpen] = useState(false);
	const [previewOpen, setPreviewOpen] = useState(false);
	const shouldReduceMotion = useReducedMotion();
	const previewRef = useRef<HTMLVideoElement>(null);
	const handleDialogOpenChange = useCallback((nextOpen: boolean) => {
		setOpen(nextOpen);
		if (nextOpen) {
			setPreviewOpen(false);
		}
	}, []);
	const handlePreviewOpenChange = useCallback(
		(nextOpen: boolean) => setPreviewOpen(nextOpen && !open),
		[open]
	);

	useEffect(() => {
		if (shouldReduceMotion) {
			previewRef.current?.pause();
		}
	}, [shouldReduceMotion]);
	return (
		<MotionConfig reducedMotion={shouldReduceMotion ? "always" : "never"}>
			<DialogPrimitive.Root onOpenChange={handleDialogOpenChange} open={open}>
				<HoverCard.Root
					closeDelay={0}
					onOpenChange={handlePreviewOpenChange}
					open={previewOpen && !open}
					openDelay={0}
				>
					<HoverCard.Trigger asChild>
						<DialogPrimitive.Trigger className={btnClassName}>
							<PlaySmall aria-hidden="true" height={12} width={10} />
							<span>{children}</span>
						</DialogPrimitive.Trigger>
					</HoverCard.Trigger>

					<HoverCard.Portal>
						<HoverCard.Content
							align="center"
							className={`${styles.hoverContent} bg-gray3 relative z-10 overflow-clip rounded-xl`}
							side="top"
						>
							<PreviewVideo
								autoPlay={!shouldReduceMotion}
								height={435}
								loop
								poster={poster}
								ref={previewRef}
								src={src}
								type={type}
								width={200}
							/>
						</HoverCard.Content>
					</HoverCard.Portal>

					<DialogPrimitive.Portal>
						<DialogPrimitive.Overlay className="bg-overlay data-[state=closed]:motion-safe:animate-hide data-[state=open]:motion-safe:animate-show fixed inset-0 z-40" />
						<DialogPrimitive.Content className="data-[state=closed]:motion-safe:animate-hideContent data-[state=open]:motion-safe:animate-showContent fixed top-1/2 left-1/2 isolate z-50 grid w-fit -translate-1/2 place-items-center overflow-hidden rounded-xl shadow-sm md:w-fit">
							<DialogPrimitive.Title className="sr-only">
								{children} video preview
							</DialogPrimitive.Title>
							<DialogVideo open={open} poster={poster} src={src} type={type} />

							<div
								className={`${styles.gradientBg} fixed inset-x-0 top-0 z-10 flex items-center justify-end pt-4 pr-4 md:hidden`}
							>
								<DialogPrimitive.Close
									aria-label="Close video preview"
									className={`${styles.close} grid size-16 cursor-pointer place-items-center rounded-xl active:opacity-75 motion-safe:transition-all motion-safe:active:scale-90`}
								>
									<Close />
								</DialogPrimitive.Close>
							</div>
						</DialogPrimitive.Content>
					</DialogPrimitive.Portal>
				</HoverCard.Root>
			</DialogPrimitive.Root>
		</MotionConfig>
	);
}

type VideoProps = {
	poster: string;
	src: string;
	type?: Exclude<ComponentProps<"source">["type"], null>;
} & ComponentProps<"video">;

function Video({ src, type, ...props }: VideoProps) {
	return (
		<video muted playsInline preload="metadata" {...props}>
			<source src={src} type={type} />
		</video>
	);
}

function PreviewVideo(props: VideoProps) {
	// Remounts on every open, so each hover starts back in the loading state.
	const [ready, setReady] = useState(false);
	const handleCanPlay = useCallback(() => setReady(true), []);

	return (
		<>
			<Video
				{...props}
				className={cn(
					"motion-safe:transition-opacity motion-safe:duration-150",
					!ready && "opacity-0"
				)}
				onCanPlay={handleCanPlay}
				preload="auto"
			/>
			{!ready && (
				<span
					className="absolute inset-0 grid place-items-center"
					role="status"
				>
					<span className="sr-only">Loading video</span>
					<span
						aria-hidden="true"
						className="border-gray-a5 border-t-gray-a11 size-5 rounded-full border-2 motion-safe:animate-spin"
					/>
				</span>
			)}
		</>
	);
}

function DialogVideo({
	open,
	poster,
	src,
	type,
}: VideoProps & { open: boolean }) {
	const [videoRef, { state, toggle }] = useVideoControls();

	useEffect(() => {
		if (!open) {
			return;
		}

		const video = videoRef.current;
		return () => {
			video?.pause();
		};
	}, [open, videoRef]);

	return (
		<div className="group relative grid w-[calc(75vw)] max-w-100 place-items-center">
			<Video poster={poster} ref={videoRef} src={src} type={type} />

			<button
				aria-label={state === "playing" ? "Pause video" : "Play video"}
				className={cn(
					"bg-overlay/20 absolute inset-0 grid cursor-pointer place-items-center opacity-0 duration-250 group-hover:opacity-100 focus-visible:opacity-100 motion-safe:transition-all",
					state === "paused" && "opacity-100"
				)}
				onClick={toggle}
				type="button"
			>
				<AnimatePresence mode="popLayout">
					{state === "paused" && (
						<AnimateVideoIcon key="play">
							<Play className="text-gray1 dark:text-gray12" />
						</AnimateVideoIcon>
					)}
					{state === "playing" && (
						<AnimateVideoIcon key="pause">
							<Pause className="text-gray1 dark:text-gray12" />
						</AnimateVideoIcon>
					)}
				</AnimatePresence>
			</button>
		</div>
	);
}

function AnimateVideoIcon({ children }: { children: ReactNode }) {
	return (
		<motion.span
			animate={{ opacity: 1, scale: 1 }}
			className="absolute"
			exit={{ opacity: 0, scale: 0.8 }}
			initial={{ opacity: 0, scale: 0.8 }}
			transition={transitions.punchy}
		>
			{children}
		</motion.span>
	);
}
