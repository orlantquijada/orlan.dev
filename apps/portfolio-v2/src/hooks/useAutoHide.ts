import { useCallback, useEffect, useRef, useState } from "react";

// Hides player controls after `delay` ms without activity, but only while
// `enabled` (playing). `wake` on any activity, `sleep` to hide right away.
export function useAutoHide(enabled: boolean, delay = 2500) {
	const [idle, setIdle] = useState(false);
	const timer = useRef(0);

	const wake = useCallback(() => {
		setIdle(false);
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setIdle(true), delay);
	}, [delay]);

	const sleep = useCallback(() => {
		window.clearTimeout(timer.current);
		setIdle(true);
	}, []);

	useEffect(() => {
		if (enabled) {
			wake();
		}
		return () => window.clearTimeout(timer.current);
	}, [enabled, wake]);

	return { hidden: enabled && idle, sleep, wake };
}
