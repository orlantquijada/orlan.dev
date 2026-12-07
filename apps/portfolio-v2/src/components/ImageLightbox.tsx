import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { Variants } from "motion/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { MouseEvent, ReactNode, SyntheticEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { fadeOutAndPause } from "@/hooks/useVideoControls";
import ArrowRight from "@/icons/arrow-right.svg?react";
import Close from "@/icons/cross.svg?react";
import { cn } from "@/lib/general";
import styles from "./ImageLightbox.module.css";
import VideoPlayer from "./VideoPlayer/VideoPlayer";

type ImageItem = {
	alt: string;
	height?: number;
	placeholder?: string;
	src: string;
	width?: number;
};

type VideoItem = {
	alt: string;
	height: number;
	poster: string;
	src: string;
	width: number;
};

type MediaItem = ImageItem | VideoItem;

// Fits the media inside the viewport at its own aspect ratio.
function fitStyle({ width, height }: { height: number; width: number }) {
	return {
		aspectRatio: `${width} / ${height}`,
		width: `min(90vw, ${width}px, ${(85 * width) / height}vh)`,
	};
}

function stopClickPropagation(event: MouseEvent) {
	event.stopPropagation();
}

function LightboxImage({ image }: { image: ImageItem }) {
	const [isDecoded, setIsDecoded] = useState(false);
	const handleFullImageLoad = useCallback(
		(event: SyntheticEvent<HTMLImageElement>) => {
			event.currentTarget.decode().then(
				() => setIsDecoded(true),
				() => setIsDecoded(false)
			);
		},
		[]
	);

	if (!(image.placeholder && image.width && image.height)) {
		// SVG artwork needs no separate raster preview.
		return (
			// biome-ignore lint/correctness/useImageSize: SVG dimensions are intrinsic
			<img
				alt={image.alt}
				className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain md:max-h-[90vh] md:max-w-[85vw]"
				src={image.src}
			/>
		);
	}

	return (
		<div
			className="relative max-w-[90vw] md:max-w-[85vw]"
			style={fitStyle({ height: image.height, width: image.width })}
		>
			{/* biome-ignore lint/correctness/useImageSize: dimensions are set by the image container */}
			<img
				alt={image.alt}
				className="absolute inset-0 h-full w-full rounded-xl object-contain"
				src={image.placeholder}
			/>
			{/* biome-ignore lint/correctness/useImageSize: dimensions are set by the image container */}
			<img
				alt=""
				aria-hidden="true"
				className={`absolute inset-0 h-full w-full rounded-xl object-contain ${
					isDecoded ? "opacity-100" : "opacity-0"
				} motion-safe:transition-opacity motion-safe:duration-150`}
				onLoad={handleFullImageLoad}
				src={image.src}
			/>
		</div>
	);
}

function LightboxVideo({ video }: { video: VideoItem }) {
	const shouldReduceMotion = useReducedMotion();
	return (
		<VideoPlayer
			// Left/Right step through the gallery; the scrubber still seeks.
			arrowKeysSeek={false}
			autoPlay={!shouldReduceMotion}
			className="max-w-[90vw] rounded-xl md:max-w-[85vw]"
			label={video.alt}
			loop
			muted
			poster={video.poster}
			src={video.src}
			style={fitStyle(video)}
		/>
	);
}

// Wraps server-rendered thumbnails; a click on any `data-lightbox-index`
// element opens the gallery at that item.
export default function ImageLightbox({
	images,
	children,
	title,
}: {
	children: ReactNode;
	images: MediaItem[];
	title: string;
}) {
	// The index outlives `open`, so the media stays put while the dialog fades out.
	const [view, setView] = useState({ direction: 1, index: 0, open: false });
	const isOpen = view.open;
	const contentRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLElement | null>(null);

	const close = useCallback(() => {
		fadeOutAndPause(contentRef.current?.querySelector("video"));
		setView((v) => ({ ...v, open: false }));
	}, []);
	const handleOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				close();
			}
		},
		[close]
	);
	const handleContentClick = useCallback(
		(event: MouseEvent) => {
			if (event.target === event.currentTarget) {
				close();
			}
		},
		[close]
	);
	// Safari does not focus clicked buttons, so return focus to the trigger by hand.
	const handleCloseAutoFocus = useCallback((event: Event) => {
		if (triggerRef.current) {
			event.preventDefault();
			triggerRef.current.focus();
		}
	}, []);

	// Steps through the items, wrapping around at either end.
	const step = useCallback(
		(delta: number) =>
			setView((v) => ({
				...v,
				direction: Math.sign(delta),
				index: (v.index + delta + images.length) % images.length,
			})),
		[images.length]
	);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			// A focused scrubber handles its own arrows.
			if (e.defaultPrevented) {
				return;
			}
			if (e.key === "ArrowLeft") {
				e.preventDefault();
				step(-1);
			} else if (e.key === "ArrowRight") {
				e.preventDefault();
				step(1);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, step]);

	const handleClick = useCallback((e: MouseEvent) => {
		const trigger = (e.target as HTMLElement).closest<HTMLElement>(
			"[data-lightbox-index]"
		);
		const index = trigger?.dataset.lightboxIndex;
		if (index) {
			triggerRef.current = trigger;
			setView({ direction: 1, index: Number.parseInt(index, 10), open: true });
		}
	}, []);

	const item = images[view.index];

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: event delegation — children are interactive
		// biome-ignore lint/a11y/noNoninteractiveElementInteractions: event delegation — children are interactive
		// biome-ignore lint/a11y/useKeyWithClickEvents: keyboard events handled by the dialog
		<div onClick={handleClick}>
			{children}
			<DialogPrimitive.Root onOpenChange={handleOpenChange} open={isOpen}>
				<DialogPrimitive.Portal>
					<DialogPrimitive.Overlay
						className={cn(styles.backdrop, "bg-overlay fixed inset-0 z-40")}
					/>
					<DialogPrimitive.Content
						className={cn(
							styles.shell,
							"fixed inset-0 z-50 flex items-center justify-center outline-none"
						)}
						onClick={handleContentClick}
						onCloseAutoFocus={handleCloseAutoFocus}
						ref={contentRef}
					>
						<DialogPrimitive.Title className="sr-only">
							{title}
						</DialogPrimitive.Title>
						{item && (
							<div
								// Above the side nav buttons, which overlap narrow screens' edges.
								className={cn(styles.media, "relative z-20")}
								key={view.index}
							>
								{"poster" in item ? (
									<LightboxVideo video={item} />
								) : (
									<LightboxImage image={item} />
								)}
							</div>
						)}

						<NavButton direction={-1} onStep={step} />
						<NavButton direction={1} onStep={step} />

						{/* biome-ignore lint/a11y/noStaticElementInteractions: stop-propagation wrapper only */}
						{/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: stop-propagation wrapper only */}
						{/* biome-ignore lint/a11y/useKeyWithClickEvents: stop-propagation wrapper only */}
						<div
							className="fixed inset-x-0 top-0 z-10 flex items-center justify-end pt-4 pr-4"
							onClick={stopClickPropagation}
						>
							<DialogPrimitive.Close
								aria-label="Close gallery"
								className="bg-gray-a3 text-gray1 dark:text-gray12 grid size-12 cursor-pointer place-items-center rounded-xl active:opacity-75 motion-safe:transition-all motion-safe:active:scale-90 md:size-16"
							>
								<Close />
							</DialogPrimitive.Close>
						</div>

						{/* biome-ignore lint/a11y/noStaticElementInteractions: stop-propagation wrapper only */}
						{/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: stop-propagation wrapper only */}
						{/* biome-ignore lint/a11y/useKeyWithClickEvents: stop-propagation wrapper only */}
						<div
							className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-black/50 px-3 py-1.5 text-sm text-white tabular-nums"
							onClick={stopClickPropagation}
						>
							<Counter
								direction={view.direction}
								index={view.index}
								total={images.length}
							/>
						</div>
					</DialogPrimitive.Content>
				</DialogPrimitive.Portal>
			</DialogPrimitive.Root>
		</div>
	);
}

function NavButton({
	direction,
	onStep,
}: {
	direction: -1 | 1;
	onStep: (delta: number) => void;
}) {
	const isPrev = direction === -1;
	const handleClick = useCallback(
		(e: MouseEvent) => {
			e.stopPropagation();
			onStep(direction);
		},
		[direction, onStep]
	);

	return (
		<button
			aria-label={isPrev ? "Previous" : "Next"}
			className={cn(
				"text-gray1 dark:text-gray12 bg-transparent",
				"fixed top-1/2 z-10 grid -translate-y-1/2 cursor-pointer",
				"h-[60vh] w-12 place-items-center motion-safe:transition-all md:w-16",
				"active:opacity-75",
				isPrev ? "left-0" : "right-0"
			)}
			onClick={handleClick}
			type="button"
		>
			<ArrowRight className={cn("size-5 md:size-6", isPrev && "rotate-180")} />
		</button>
	);
}

// The current number rolls the way the gallery moved: up for next, down for previous.
const roll: Variants = {
	center: { opacity: 1, y: 0 },
	enter: (direction: number) => ({ opacity: 0, y: `${direction * 100}%` }),
	exit: (direction: number) => ({ opacity: 0, y: `${direction * -100}%` }),
};
const rollTransition = { duration: 0.18, ease: [0.23, 1, 0.32, 1] } as const;

function Counter({
	direction,
	index,
	total,
}: {
	direction: number;
	index: number;
	total: number;
}) {
	return (
		<>
			<span aria-hidden="true">
				{/* Fixed to the widest number, so the counter never changes width. */}
				<span
					className="inline-grid overflow-hidden text-right align-bottom"
					style={{ width: `${String(total).length}ch` }}
				>
					<MotionConfig reducedMotion="user">
						<AnimatePresence custom={direction} initial={false}>
							<motion.span
								animate="center"
								className="[grid-area:1/1]"
								custom={direction}
								exit="exit"
								initial="enter"
								key={index}
								transition={rollTransition}
								variants={roll}
							>
								{index + 1}
							</motion.span>
						</AnimatePresence>
					</MotionConfig>
				</span>{" "}
				/ {total}
			</span>
			<span className="sr-only" role="status">
				{index + 1} of {total}
			</span>
		</>
	);
}
