// Load-bearing: on note pages this puts the global sheet ahead of the note
// components' styles, so e.g. Pre's 12px radius beats .surface's 16px.
import "../styles/global.css";

import { useCopy } from "@/hooks/useCopy";
import { cn } from "@/lib/general";

type Props = {
	char: string;
};

export default function Unicode({ char }: Props) {
	const [copied, copy] = useCopy(1500);
	const copyChar = () => copy(char);

	return (
		<button
			aria-label={`Copy ${char}`}
			className="dark:border-gray-a3 dark:bg-gray-a3 dark:hover:bg-gray-a4 flex aspect-square h-24 items-center justify-center rounded-2xl bg-[hsla(0,0%,99%,0.4)] transition duration-300 hover:bg-[hsla(0,0%,99%,0.6)]"
			onClick={copyChar}
			type="button"
		>
			<span
				className={cn(
					"text-gray11 text-6xl font-bold opacity-50",
					copied && "text-gray12 opacity-100"
				)}
			>
				{copied ? "✓" : char}
			</span>
		</button>
	);
}
