import { useRef, useState } from "react";

// Copies text and reports `copied` for a moment, so buttons can show a check.
export function useCopy(resetAfterMs = 2000) {
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const copy = async (text: string) => {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			return;
		}
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), resetAfterMs);
	};

	return [copied, copy] as const;
}
