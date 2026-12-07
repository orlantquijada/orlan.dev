import type { HTMLAttributes } from "astro/types";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useVideoControls } from "@/hooks/useVideoControls";
import { cn } from "@/lib/general";

// The video and link buttons sit on footage, not on the page, so they keep
// one light look in both themes and read on light and dark frames alike.
export const footageButtonClass =
	"grid aspect-square h-10 place-items-center rounded-full bg-white/90 text-neutral-800 shadow-[0_1px_4px_rgb(0_0_0/0.25)] backdrop-blur-sm transition-all duration-300 hover:bg-white hover:duration-150";

type Props = {
	/** The recording's own ratio, as CSS `aspect-ratio`. */
	aspect: string;
	children?: ReactNode;
	pausedIcon?: ReactNode;
	playingIcon?: ReactNode;
	poster: string;
	src: string;
	type?: Exclude<HTMLAttributes<"source">["type"], null>;
};

export default function Video({
	aspect,
	src,
	poster,
	type = "video/mp4",
	pausedIcon,
	playingIcon,
}: Props) {
	const [videoRef, { state, toggle }] = useVideoControls();
	const shouldReduceMotion = useReducedMotion();

	useEffect(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}

		if (shouldReduceMotion) {
			video.pause();
		} else if (video.paused) {
			// Autoplay can be blocked by the browser; the control remains paused.
			video.play().catch(() => video.pause());
		}
	}, [shouldReduceMotion, videoRef]);

	return (
		<div className="relative" style={{ aspectRatio: aspect }}>
			<video
				className="size-full object-cover object-top"
				controls={false}
				loop
				muted
				playsInline
				poster={poster}
				preload="none"
				ref={videoRef}
			>
				<source src={src} type={type} />
			</video>

			<button
				aria-label={state === "playing" ? "Pause video" : "Play video"}
				className={cn(
					footageButtonClass,
					"absolute right-4 bottom-4 z-10 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 motion-safe:transition-all motion-reduce:transition-none",
					state === "paused" && "translate-y-0 opacity-100"
				)}
				onClick={toggle}
				type="button"
			>
				<span
					className={cn(
						"absolute opacity-0",
						state === "paused" && "opacity-100"
					)}
				>
					{playingIcon}
				</span>
				<span
					className={cn(
						"absolute opacity-0",
						state === "playing" && "opacity-100"
					)}
				>
					{pausedIcon}
				</span>
			</button>
		</div>
	);
}
