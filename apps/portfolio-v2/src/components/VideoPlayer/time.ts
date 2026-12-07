function split(seconds: number) {
	const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
	return [Math.floor(whole / 60), whole % 60] as const;
}

// "1:05", or "01:05" with padded minutes.
export function clock(seconds: number, padMinutes = false) {
	const [minutes, rest] = split(seconds);
	const m = padMinutes ? String(minutes).padStart(2, "0") : String(minutes);
	return `${m}:${String(rest).padStart(2, "0")}`;
}

const plural = (count: number, unit: string) =>
	`${count} ${unit}${count === 1 ? "" : "s"}`;

// "1 minute 5 seconds", for screen readers.
export function spokenTime(seconds: number) {
	const [minutes, rest] = split(seconds);
	if (!minutes) {
		return plural(rest, "second");
	}
	return rest
		? `${plural(minutes, "minute")} ${plural(rest, "second")}`
		: plural(minutes, "minute");
}
