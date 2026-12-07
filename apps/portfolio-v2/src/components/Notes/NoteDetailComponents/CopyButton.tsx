import type { MouseEvent } from "react";
import { useCopy } from "@/hooks/useCopy";
import Check from "@/icons/check.svg?react";

export default function CopyButton() {
	const [copied, copy] = useCopy();

	const copyCode = (event: MouseEvent<HTMLButtonElement>) => {
		const pre = event.currentTarget.closest(".root")?.querySelector("pre");
		if (pre) {
			copy(pre.textContent);
		}
	};

	return (
		<button
			aria-label={copied ? "Copied" : "Copy code"}
			className="text-gray11 hover:bg-gray-a3 hover:text-gray12 active:bg-gray-a5 flex h-7 w-7 cursor-copy items-center justify-center rounded-lg transition-[colors,transform] active:scale-[0.96]"
			onClick={copyCode}
			type="button"
		>
			{copied ? (
				<Check className="h-4 w-4" />
			) : (
				<svg
					className="h-4 w-4"
					fill="none"
					stroke="currentColor"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2"
					viewBox="0 0 24 24"
				>
					<title>copy</title>
					<rect height="13" rx="2" ry="2" width="13" x="9" y="9" />
					<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
				</svg>
			)}
		</button>
	);
}
