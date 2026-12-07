import { atom, onMount } from "nanostores";

export type TimeMode = "elapsed" | "remaining";

const storageKey = "video-time-mode";

// Every player shares one readout mode; elapsed (like YouTube) by default.
export const $timeMode = atom<TimeMode>("elapsed");

onMount($timeMode, () => {
	try {
		if (localStorage.getItem(storageKey) === "remaining") {
			$timeMode.set("remaining");
		}
	} catch {
		// Storage can be blocked; the default still works.
	}
});

export function toggleTimeMode() {
	const next = $timeMode.get() === "elapsed" ? "remaining" : "elapsed";
	$timeMode.set(next);
	try {
		localStorage.setItem(storageKey, next);
	} catch {
		// Storage can be blocked; the choice then lasts until reload.
	}
}
