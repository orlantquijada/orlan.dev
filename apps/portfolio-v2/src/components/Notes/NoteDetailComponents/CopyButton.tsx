import type { MouseEvent } from "react";
import { useRef, useState } from "react";

import Check from "@/icons/check.svg?react";
import { copyToClipboard } from "@/lib/general";

export default function CopyButton() {
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const copyCode = async (event: MouseEvent<HTMLButtonElement>) => {
		const pre = event.currentTarget.closest(".root")?.querySelector("pre");
		if (!pre) {
			return;
		}
		const ok = await copyToClipboard(pre.textContent);
		if (!ok) {
			return;
		}
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), 2000);
	};

	return (
		<button
			aria-label={copied ? "Copied" : "Copy code"}
			className="bg-gray-a3 text-gray11 hover:bg-gray-a4 hover:text-gray12 active:bg-gray-a5 absolute top-3 right-3 flex h-8 w-8 cursor-copy items-center justify-center rounded-lg transition-[colors,transform] active:scale-[0.96]"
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
