import type { KeyboardEvent, PointerEvent } from "react";
import { useRef, useState } from "react";
import type { VideoControls } from "@/hooks/useVideoControls";
import { cn } from "@/lib/general";
import { clock, spokenTime } from "./time";

type Props = {
	buffered: number;
	controls: VideoControls;
	time: number;
};

function fractionAt(event: PointerEvent<HTMLElement>) {
	const { left, width } = event.currentTarget.getBoundingClientRect();
	return Math.min(1, Math.max(0, (event.clientX - left) / width));
}

// A hand-rolled slider. The whole element is the hit area (the bar's full
// height); the 3px track is only its visual.
export default function Scrubber({ buffered, controls, time }: Props) {
	const { duration, seek, seekBy, state } = controls;
	const [hover, setHover] = useState<number | null>(null);
	const [dragging, setDragging] = useState(false);
	const resumeRef = useRef<boolean>(false);

	const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (event.button !== 0 || !duration) {
			return;
		}
		event.currentTarget.setPointerCapture(event.pointerId);
		resumeRef.current = state === "playing";
		controls.pause();
		setDragging(true);
		setHover(fractionAt(event));
		seek(fractionAt(event) * duration);
	};

	const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (dragging || event.pointerType === "mouse") {
			setHover(fractionAt(event));
		}
		if (dragging) {
			seek(fractionAt(event) * duration);
		}
	};

	const handlePointerLeave = () => {
		if (!dragging) {
			setHover(null);
		}
	};

	// Capture ends on pointerup and on cancel alike.
	const handleLostCapture = (event: PointerEvent<HTMLDivElement>) => {
		setDragging(false);
		if (event.pointerType !== "mouse") {
			setHover(null);
		}
		if (resumeRef.current) {
			resumeRef.current = false;
			controls.play();
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const steps: Record<string, number> = {
			ArrowDown: -5,
			ArrowLeft: -5,
			ArrowRight: 5,
			ArrowUp: 5,
			PageDown: -duration / 10,
			PageUp: duration / 10,
		};
		if (event.key === "Home") {
			seek(0);
		} else if (event.key === "End") {
			seek(duration);
		} else if (event.key in steps) {
			seekBy(steps[event.key] ?? 0);
		} else {
			return;
		}
		// Handled here, so the player and the gallery leave the key alone.
		event.preventDefault();
	};

	const progress = duration ? Math.min(1, time / duration) : 0;

	return (
		<div
			aria-label="Seek"
			aria-valuemax={Math.floor(duration)}
			aria-valuemin={0}
			aria-valuenow={Math.floor(time)}
			aria-valuetext={`${spokenTime(time)} of ${spokenTime(duration)}`}
			className="relative flex h-full min-w-0 flex-1 cursor-pointer touch-none items-center rounded-full"
			onKeyDown={handleKeyDown}
			onLostPointerCapture={handleLostCapture}
			onPointerDown={handlePointerDown}
			onPointerLeave={handlePointerLeave}
			onPointerMove={handlePointerMove}
			role="slider"
			tabIndex={0}
		>
			<div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/30">
				<div
					className="absolute inset-0 origin-left bg-white/30"
					style={{ transform: `scaleX(${duration ? buffered / duration : 0})` }}
				/>
				{hover !== null && (
					<div
						className="absolute inset-0 origin-left bg-white/40"
						style={{ transform: `scaleX(${hover})` }}
					/>
				)}
				<div
					className={cn(
						"absolute inset-0 origin-left bg-white",
						// Playback already moves it every frame; dragging must track the pointer.
						!(dragging || state === "playing") &&
							"motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out"
					)}
					data-testid="scrubber-fill"
					style={{ transform: `scaleX(${progress})` }}
				/>
			</div>
			{hover !== null && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute bottom-full mb-2 -translate-x-1/2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] text-white tabular-nums"
					style={{ left: `clamp(1rem, ${hover * 100}%, 100% - 1rem)` }}
				>
					{clock(hover * duration)}
				</span>
			)}
		</div>
	);
}
