import type { ComponentRef, RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export type PlaybackState = "playing" | "paused" | "ended";

type Snapshot = {
	duration: number;
	fullscreen: boolean;
	fullscreenSupported: boolean;
	muted: boolean;
	pip: boolean;
	pipSupported: boolean;
	ready: boolean;
	state: PlaybackState;
	volume: number;
};

type FullscreenDocument = Document & {
	mozCancelFullScreen?: () => void;
	mozFullScreenElement?: Element | null;
	msExitFullscreen?: () => void;
	msFullscreenElement?: Element | null;
	webkitExitFullscreen?: () => void;
	webkitFullscreenElement?: Element | null;
	webkitFullscreenEnabled?: boolean;
};

type FullscreenTarget = HTMLElement & {
	mozRequestFullScreen?: () => void;
	msRequestFullscreen?: () => void;
	webkitRequestFullscreen?: () => void;
};

// iPhone Safari can only take the video itself fullscreen, in the native player.
type IOSVideo = HTMLVideoElement & {
	webkitDisplayingFullscreen?: boolean;
	webkitEnterFullscreen?: () => void;
};

// Seeks stop just short of the end, so a looping video never flashes its
// first frame and an ended one does not flicker back.
const END_GAP = 0.1;

const VIDEO_EVENTS = [
	"play",
	"pause",
	"ended",
	"seeked",
	"volumechange",
	"durationchange",
	"loadedmetadata",
	"canplay",
	"emptied",
	"enterpictureinpicture",
	"leavepictureinpicture",
	"webkitbeginfullscreen",
	"webkitendfullscreen",
];
const FULLSCREEN_EVENTS = [
	"fullscreenchange",
	"webkitfullscreenchange",
	"mozfullscreenchange",
	"MSFullscreenChange",
];

const initial: Snapshot = {
	duration: 0,
	fullscreen: false,
	fullscreenSupported: false,
	muted: false,
	pip: false,
	pipSupported: false,
	ready: false,
	state: "paused",
	volume: 1,
};

const noop = () => undefined;
const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

function fullscreenElement() {
	const doc = document as FullscreenDocument;
	return (
		doc.fullscreenElement ??
		doc.webkitFullscreenElement ??
		doc.mozFullScreenElement ??
		doc.msFullscreenElement ??
		null
	);
}

function canFullscreenElements() {
	const doc = document as FullscreenDocument;
	return Boolean(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled);
}

// NaN before metadata, Infinity for streams: both mean "unknown" here.
function durationOf(video: HTMLVideoElement) {
	return Number.isFinite(video.duration) ? video.duration : 0;
}

function stateOf(video: HTMLVideoElement): PlaybackState {
	if (video.ended) {
		return "ended";
	}
	return video.paused ? "paused" : "playing";
}

function read(video: IOSVideo): Snapshot {
	return {
		duration: durationOf(video),
		fullscreen: Boolean(
			fullscreenElement()?.contains(video) || video.webkitDisplayingFullscreen
		),
		fullscreenSupported:
			canFullscreenElements() ||
			typeof video.webkitEnterFullscreen === "function",
		muted: video.muted,
		pip: document.pictureInPictureElement === video,
		pipSupported:
			Boolean(document.pictureInPictureEnabled) &&
			!video.disablePictureInPicture &&
			typeof video.requestPictureInPicture === "function",
		ready: video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA,
		state: stateOf(video),
		volume: video.volume,
	};
}

function same(a: Snapshot, b: Snapshot) {
	return (Object.keys(a) as (keyof Snapshot)[]).every(
		(key) => a[key] === b[key]
	);
}

// One video with sound at a time: muted loops keep playing alongside it.
function pauseOtherAudibleVideos(video: HTMLVideoElement) {
	if (video.muted || video.paused) {
		return;
	}
	for (const other of document.querySelectorAll("video")) {
		if (other !== video && !other.muted && !other.paused) {
			other.pause();
		}
	}
}

export function useVideoControls() {
	const videoRef = useRef<ComponentRef<"video">>(null);
	const [snapshot, setSnapshot] = useState(initial);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}

		const sync = () => {
			const next = read(video);
			setSnapshot((prev) => (same(prev, next) ? prev : next));
		};
		const onChange = () => {
			sync();
			pauseOtherAudibleVideos(video);
		};

		for (const type of VIDEO_EVENTS) {
			video.addEventListener(type, onChange);
		}
		for (const type of FULLSCREEN_EVENTS) {
			document.addEventListener(type, sync);
		}
		sync();

		return () => {
			for (const type of VIDEO_EVENTS) {
				video.removeEventListener(type, onChange);
			}
			for (const type of FULLSCREEN_EVENTS) {
				document.removeEventListener(type, sync);
			}
		};
	}, []);

	const play = useCallback(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		if (video.ended) {
			video.currentTime = 0;
		}
		// Autoplay policies can reject; the pause event keeps the state honest.
		video.play()?.catch(noop);
	}, []);

	const pause = useCallback(() => videoRef.current?.pause(), []);

	const toggle = useCallback(() => {
		const video = videoRef.current;
		if (video?.paused || video?.ended) {
			play();
		} else {
			video?.pause();
		}
	}, [play]);

	const seek = useCallback((time: number) => {
		const video = videoRef.current;
		const duration = video ? durationOf(video) : 0;
		if (video && duration) {
			video.currentTime = clamp(time, 0, Math.max(0, duration - END_GAP));
		}
	}, []);

	const seekBy = useCallback(
		(delta: number) => seek((videoRef.current?.currentTime ?? 0) + delta),
		[seek]
	);

	const setVolume = useCallback((volume: number) => {
		const video = videoRef.current;
		if (video) {
			video.volume = clamp(volume, 0, 1);
			video.muted = video.volume === 0;
		}
	}, []);

	const toggleMute = useCallback(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		video.muted = !video.muted;
		if (!video.muted && video.volume === 0) {
			video.volume = 1;
		}
	}, []);

	const togglePip = useCallback(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		const request =
			document.pictureInPictureElement === video
				? document.exitPictureInPicture()
				: video.requestPictureInPicture();
		request.catch(noop);
	}, []);

	// Takes the player's container fullscreen, so the custom controls come along.
	const toggleFullscreen = useCallback((container: HTMLElement | null) => {
		const video = videoRef.current as IOSVideo | null;
		const doc = document as FullscreenDocument;
		if (fullscreenElement()) {
			const exit =
				doc.exitFullscreen ??
				doc.webkitExitFullscreen ??
				doc.mozCancelFullScreen ??
				doc.msExitFullscreen;
			Promise.resolve(exit?.call(doc)).catch(noop);
			return;
		}
		const target = container as FullscreenTarget | null;
		if (target && canFullscreenElements()) {
			const request =
				target.requestFullscreen ??
				target.webkitRequestFullscreen ??
				target.mozRequestFullScreen ??
				target.msRequestFullscreen;
			Promise.resolve(request?.call(target)).catch(noop);
		} else {
			video?.webkitEnterFullscreen?.();
		}
	}, []);

	const controls = {
		...snapshot,
		pause,
		play,
		seek,
		seekBy,
		setVolume,
		toggle,
		toggleFullscreen,
		toggleMute,
		togglePip,
	};

	return [videoRef, controls] as const;
}

export type VideoControls = ReturnType<typeof useVideoControls>[1];

function bufferedEnd(video: HTMLVideoElement) {
	const { buffered, currentTime } = video;
	for (let i = 0; i < buffered.length; i += 1) {
		if (buffered.start(i) <= currentTime && currentTime <= buffered.end(i)) {
			return buffered.end(i);
		}
	}
	return 0;
}

// `timeupdate` fires about four times a second, so while playing the time
// follows animation frames instead, and the scrubber moves smoothly.
export function useVideoTime(
	videoRef: RefObject<HTMLVideoElement | null>,
	playing: boolean
) {
	const [time, setTime] = useState(0);
	const [buffered, setBuffered] = useState(0);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}

		let frame = 0;
		const sync = () => setTime(video.currentTime);
		const syncBuffered = () => setBuffered(bufferedEnd(video));
		const tick = () => {
			sync();
			frame = requestAnimationFrame(tick);
		};

		const events = ["timeupdate", "seeking", "seeked", "emptied"];
		for (const type of events) {
			video.addEventListener(type, sync);
		}
		video.addEventListener("progress", syncBuffered);
		video.addEventListener("timeupdate", syncBuffered);
		sync();
		syncBuffered();
		if (playing) {
			frame = requestAnimationFrame(tick);
		}

		return () => {
			cancelAnimationFrame(frame);
			for (const type of events) {
				video.removeEventListener(type, sync);
			}
			video.removeEventListener("progress", syncBuffered);
			video.removeEventListener("timeupdate", syncBuffered);
		};
	}, [playing, videoRef]);

	return { buffered, time };
}

// Closing a player: the sound fades out instead of cutting off, then the
// video pauses and keeps its volume for next time.
export function fadeOutAndPause(video: HTMLVideoElement | null | undefined) {
	if (!video || video.paused) {
		return;
	}
	if (video.muted || video.volume === 0) {
		video.pause();
		return;
	}
	const from = video.volume;
	const start = performance.now();
	const step = (now: number) => {
		const progress = Math.min(1, (now - start) / 150);
		video.volume = from * (1 - progress);
		if (progress < 1) {
			requestAnimationFrame(step);
		} else {
			video.pause();
			video.volume = from;
		}
	};
	requestAnimationFrame(step);
}
