import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as HoverCard from "@radix-ui/react-hover-card";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { fadeOutAndPause } from "@/hooks/useVideoControls";
import Close from "@/icons/cross.svg?react";
import PlaySmall from "@/icons/play.svg?react";
import { cn } from "@/lib/general";
import { buttonStyles } from "./Button";
import VideoPlayer from "./VideoPlayer/VideoPlayer";
import styles from "./VideoPreviewDialog.module.css";

type Props = {
	children: ReactNode;
	height: number;
	/** Accessible name of the video. */
	label: string;
	width: number;
} & VideoProps;

const btnClassName = buttonStyles({
	className:
		"inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 leading-4.5 align-middle",
	translucent: true,
});

// Fits the card in the viewport (less the 1rem padding) at the video's own
// aspect ratio, never past its natural width.
function cardStyle(width: number, height: number) {
	return {
		aspectRatio: `${width} / ${height}`,
		width: `min(100%, 860px, ${width}px, calc((100dvh - 2rem) * ${width / height}))`,
	};
}

export default function VideoPreviewDialog({
	children,
	height,
	label,
	poster,
	src,
	type,
	width,
}: Props) {
	const [open, setOpen] = useState(false);
	const [previewOpen, setPreviewOpen] = useState(false);
	const shouldReduceMotion = useReducedMotion();
	const previewRef = useRef<HTMLVideoElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const handleDialogOpenChange = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			fadeOutAndPause(contentRef.current?.querySelector("video"));
		}
		setOpen(nextOpen);
		if (nextOpen) {
			setPreviewOpen(false);
		}
	}, []);
	const handlePreviewOpenChange = useCallback(
		(nextOpen: boolean) => setPreviewOpen(nextOpen && !open),
		[open]
	);
	// The content spans the viewport; a click outside the card is a backdrop click.
	const handleContentClick = useCallback(
		(event: MouseEvent) => {
			if (event.target === event.currentTarget) {
				handleDialogOpenChange(false);
			}
		},
		[handleDialogOpenChange]
	);

	useEffect(() => {
		if (shouldReduceMotion) {
			previewRef.current?.pause();
		}
	}, [shouldReduceMotion]);
	return (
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
					<DialogPrimitive.Overlay
						className={cn(styles.overlay, "bg-overlay fixed inset-0 z-40")}
					/>
					<DialogPrimitive.Content
						className={cn(
							styles.content,
							"fixed inset-0 z-50 flex items-center justify-center p-4 outline-none"
						)}
						onClick={handleContentClick}
						ref={contentRef}
					>
						<DialogPrimitive.Title className="sr-only">
							{children} video preview
						</DialogPrimitive.Title>
						<VideoPlayer
							className={cn(styles.card, "rounded-[12px] shadow-sm")}
							label={label}
							poster={poster}
							src={src}
							style={cardStyle(width, height)}
							type={type}
							variant="modal"
						>
							<DialogPrimitive.Close
								aria-label="Close video"
								className="absolute top-2 right-2 z-10 grid size-12 cursor-pointer place-items-center rounded-full bg-black/25 text-white backdrop-blur-md motion-safe:transition-transform motion-safe:hover:scale-110 motion-safe:active:scale-90"
							>
								<Close aria-hidden="true" className="size-7" />
							</DialogPrimitive.Close>
						</VideoPlayer>
					</DialogPrimitive.Content>
				</DialogPrimitive.Portal>
			</HoverCard.Root>
		</DialogPrimitive.Root>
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
