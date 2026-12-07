import { useStore } from "@nanostores/react";
import { AnimatePresence, motion } from "motion/react";
import type {
	ComponentProps,
	CSSProperties,
	KeyboardEvent,
	MouseEvent,
	PointerEvent,
	ReactNode,
} from "react";
import { useRef } from "react";
import { useAutoHide } from "@/hooks/useAutoHide";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { VideoControls } from "@/hooks/useVideoControls";
import { useVideoControls, useVideoTime } from "@/hooks/useVideoControls";
import Collapse from "@/icons/collapse.svg?react";
import Expand from "@/icons/expand.svg?react";
import PauseSmall from "@/icons/pause.svg?react";
import Pause from "@/icons/pause-big.svg?react";
import Pip from "@/icons/pip.svg?react";
import PlaySmall from "@/icons/play.svg?react";
import Play from "@/icons/play-big.svg?react";
import Replay from "@/icons/reset.svg?react";
import Volume from "@/icons/volume.svg?react";
import VolumeOff from "@/icons/volume-off.svg?react";
import { cn } from "@/lib/general";
import { $timeMode, toggleTimeMode } from "@/stores/videoTime";
import Scrubber from "./Scrubber";
import { clock } from "./time";
import styles from "./VideoPlayer.module.css";

export type VideoPlayerProps = {
	/** Pass false where Left/Right already mean something, like a gallery. */
	arrowKeysSeek?: boolean;
	autoPlay?: boolean;
	/** Extra chrome over the video, such as a close button. */
	children?: ReactNode;
	className?: string;
	/** Accessible name of the video. */
	label: string;
	loop?: boolean;
	muted?: boolean;
	poster: string;
	src: string;
	style?: CSSProperties;
	type?: string | undefined;
	/** "bar": floating controls bar. "modal": big play icon, for a lightbox. */
	variant?: "bar" | "modal";
};

const FRAME = 0.04;
const DIGIT = /^\d$/u;

const playLabels = {
	ended: "Replay video",
	paused: "Play video",
	playing: "Pause video",
};

export default function VideoPlayer({
	arrowKeysSeek = true,
	autoPlay = false,
	children,
	className,
	label,
	loop = false,
	muted = false,
	poster,
	src,
	style,
	type = "video/mp4",
	variant = "bar",
}: VideoPlayerProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [videoRef, controls] = useVideoControls();
	const playing = controls.state === "playing";
	const { buffered, time } = useVideoTime(
		videoRef,
		playing && variant === "bar"
	);
	const { hidden, sleep, wake } = useAutoHide(playing);
	// A touch on hidden controls only reveals them; it does not toggle playback.
	const revealOnlyRef = useRef<boolean>(false);

	const toggleFullscreen = () => controls.toggleFullscreen(rootRef.current);

	const handleSurfaceClick = (event: MouseEvent) => {
		const revealOnly = revealOnlyRef.current;
		revealOnlyRef.current = false;
		// Keyboard activation (detail 0) always toggles.
		if (revealOnly && event.detail !== 0) {
			return;
		}
		controls.toggle();
	};

	const handlePointerDown = (event: PointerEvent) => {
		revealOnlyRef.current = event.pointerType !== "mouse" && hidden;
		wake();
	};

	const handlePointerLeave = (event: PointerEvent) => {
		if (event.pointerType === "mouse") {
			sleep();
		}
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		wake();
		if (
			event.defaultPrevented ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey
		) {
			return;
		}
		const key = event.key.toLowerCase();
		// Space and Enter on a button press that button.
		const onButton = event.target instanceof HTMLButtonElement;
		const step = (delta: number) => {
			controls.pause();
			controls.seekBy(delta);
		};
		const actions: Record<string, (() => void) | false> = {
			" ": !onButton && controls.toggle,
			",": () => step(-FRAME),
			".": () => step(FRAME),
			arrowdown: () => controls.changeVolume(-0.1),
			arrowleft: arrowKeysSeek && (() => controls.seekBy(-5)),
			arrowright: arrowKeysSeek && (() => controls.seekBy(5)),
			arrowup: () => controls.changeVolume(0.1),
			f: toggleFullscreen,
			j: () => controls.seekBy(-10),
			k: controls.toggle,
			l: () => controls.seekBy(10),
			m: controls.toggleMute,
		};
		const action = DIGIT.test(key)
			? () => controls.seek((controls.duration * Number(key)) / 10)
			: actions[key];
		if (action) {
			event.preventDefault();
			action();
		}
	};

	return (
		// biome-ignore lint/a11y/noNoninteractiveElementInteractions: shortcuts for the focused controls inside; every action also has a button
		// biome-ignore lint/a11y/noStaticElementInteractions: same as above
		<div
			className={cn(
				styles.root,
				"relative isolate overflow-hidden bg-black",
				className
			)}
			data-active={hidden ? undefined : ""}
			data-state={controls.state}
			data-variant={variant}
			onFocus={wake}
			onKeyDown={handleKeyDown}
			onPointerDown={handlePointerDown}
			onPointerLeave={handlePointerLeave}
			onPointerMove={wake}
			ref={rootRef}
			style={style}
		>
			<video
				aria-label={label}
				autoPlay={autoPlay}
				className={cn(styles.video, "size-full object-cover")}
				loop={loop}
				muted={muted}
				onClick={variant === "bar" ? handleSurfaceClick : undefined}
				onDoubleClick={variant === "bar" ? toggleFullscreen : undefined}
				playsInline
				poster={poster}
				preload={variant === "modal" ? "auto" : "metadata"}
				ref={videoRef}
			>
				<source src={src} type={type} />
			</video>

			{variant === "modal" ? (
				<ModalChrome
					controls={controls}
					onFullscreen={toggleFullscreen}
					onSurfaceClick={handleSurfaceClick}
					poster={poster}
					time={time}
				/>
			) : (
				<ControlsBar
					buffered={buffered}
					controls={controls}
					onFullscreen={toggleFullscreen}
					time={time}
				/>
			)}
			{children}
		</div>
	);
}

type ChromeProps = {
	controls: VideoControls;
	onFullscreen: () => void;
	time: number;
};

function ControlsBar({
	buffered,
	controls,
	onFullscreen,
	time,
}: ChromeProps & { buffered: number }) {
	const { fullscreen, muted, pip, state } = controls;

	return (
		<div
			className={cn(
				styles.chrome,
				styles.bar,
				"absolute inset-x-2 bottom-2 flex h-9 items-center gap-0.5 rounded-full bg-black/40 px-1 text-white backdrop-blur-[10px] backdrop-brightness-80 pointer-coarse:h-11"
			)}
		>
			<BarButton label={playLabels[state]} onClick={controls.toggle}>
				{state === "playing" && <PauseSmall fill="currentColor" />}
				{state === "paused" && <PlaySmall />}
				{state === "ended" && <Replay />}
			</BarButton>
			<Scrubber buffered={buffered} controls={controls} time={time} />
			<TimeReadout
				className={cn(
					styles.readout,
					"h-full rounded-full px-1.5 text-xs hover:bg-white/15"
				)}
				duration={controls.duration}
				time={time}
			/>
			<BarButton
				label={muted ? "Unmute" : "Mute"}
				onClick={controls.toggleMute}
			>
				{muted ? <VolumeOff /> : <Volume />}
			</BarButton>
			{controls.pipSupported && (
				<BarButton
					className={styles.pip}
					label={pip ? "Exit picture-in-picture" : "Enter picture-in-picture"}
					onClick={controls.togglePip}
				>
					<Pip />
				</BarButton>
			)}
			{controls.fullscreenSupported && (
				<BarButton
					label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
					onClick={onFullscreen}
				>
					{fullscreen ? <Collapse /> : <Expand />}
				</BarButton>
			)}
		</div>
	);
}

function BarButton({
	className,
	label,
	...props
}: { label: string } & ComponentProps<"button">) {
	return (
		<button
			{...props}
			aria-label={label}
			className={cn(
				"grid shrink-0 cursor-pointer place-items-center rounded-full p-1.5 hover:bg-white/15 pointer-coarse:size-11 pointer-coarse:p-0 [&_svg]:size-3.5",
				className
			)}
			type="button"
		/>
	);
}

// Elapsed by default; a click flips every player to remaining time.
function TimeReadout({
	className,
	duration,
	time,
}: {
	className?: string;
	duration: number;
	time: number;
}) {
	const mode = useStore($timeMode);
	const remaining = Math.ceil(Math.max(0, duration - time));
	const label =
		mode === "elapsed"
			? `${clock(time)} / ${clock(duration)}, elapsed time. Show remaining time`
			: `-${clock(remaining, true)}s, remaining time of ${clock(duration)}. Show elapsed time`;

	return (
		<button
			aria-label={label}
			className={cn(
				"shrink-0 cursor-pointer whitespace-nowrap tabular-nums",
				className
			)}
			onClick={toggleTimeMode}
			type="button"
		>
			<span className={styles.readoutText}>
				{mode === "elapsed" ? (
					`${clock(time)} / ${clock(duration)}`
				) : (
					<>
						-{clock(remaining, true)}
						<span className="opacity-70">s</span>
					</>
				)}
			</span>
		</button>
	);
}

function ModalChrome({
	controls,
	onFullscreen,
	onSurfaceClick,
	poster,
	time,
}: ChromeProps & {
	onSurfaceClick: (event: MouseEvent) => void;
	poster: string;
}) {
	const { ready, state } = controls;
	const shouldReduceMotion = useReducedMotion();

	return (
		<>
			{/* The poster holds until the video can play, then crossfades away. */}
			{/* biome-ignore lint/correctness/useImageSize: fills the player */}
			<img
				alt=""
				aria-hidden="true"
				className={cn(
					styles.poster,
					"pointer-events-none absolute inset-0 size-full object-cover",
					ready && "opacity-0"
				)}
				src={poster}
			/>
			{!ready && (
				<span className="absolute right-3 bottom-3 z-10" role="status">
					<span className="sr-only">Loading video</span>
					<span
						aria-hidden="true"
						className="block size-4 rounded-full border-2 border-white/30 border-t-white motion-safe:animate-spin"
					/>
				</span>
			)}

			<button
				aria-label={playLabels[state]}
				className={cn(
					styles.surface,
					"group absolute inset-0 grid cursor-pointer place-items-center rounded-[inherit]"
				)}
				onClick={onSurfaceClick}
				onDoubleClick={onFullscreen}
				type="button"
			>
				<span className={cn(styles.scrim, "absolute inset-0 bg-black/10")} />
				<span
					className={cn(
						styles.chrome,
						"grid place-items-center text-white motion-safe:transition-transform motion-safe:group-hover:scale-[1.02] motion-safe:group-active:scale-[0.98]"
					)}
				>
					<AnimatePresence initial={false} mode="popLayout">
						<motion.span
							animate={{ opacity: 1, scale: 1 }}
							className="grid size-18 place-items-center"
							exit={{ opacity: 0, scale: 0.8 }}
							initial={{ opacity: 0, scale: 0.8 }}
							key={state}
							transition={
								shouldReduceMotion
									? { duration: 0 }
									: { duration: 0.1, ease: "easeOut" }
							}
						>
							{state === "playing" && <Pause />}
							{state === "paused" && <Play />}
							{state === "ended" && <Replay className="size-12" />}
						</motion.span>
					</AnimatePresence>
				</span>
			</button>

			<div
				className={cn(
					styles.chrome,
					"pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/50"
				)}
			/>
			<TimeReadout
				className={cn(
					styles.chrome,
					"absolute bottom-2 left-2 rounded-md px-2 py-1.5 font-mono text-xs text-white hover:bg-white/15 pointer-coarse:min-h-11"
				)}
				duration={controls.duration}
				time={time}
			/>
			{ready && controls.pipSupported && (
				<button
					aria-label={
						controls.pip
							? "Exit picture-in-picture"
							: "Enter picture-in-picture"
					}
					className={cn(
						styles.chrome,
						"absolute right-2 bottom-2 grid size-10 cursor-pointer place-items-center rounded-lg bg-white/15 text-white backdrop-blur-md hover:bg-white/25 pointer-coarse:size-11 [&_svg]:size-4"
					)}
					onClick={controls.togglePip}
					type="button"
				>
					<Pip />
				</button>
			)}
		</>
	);
}
