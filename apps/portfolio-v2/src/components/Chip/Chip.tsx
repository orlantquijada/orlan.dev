import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "cva";
import { cva } from "cva";
import type { ReactNode, Ref } from "react";
import { twMerge } from "tailwind-merge";

const chipStyles = cva(
	"dark:border-gray-a6 dark:hover:border-gray-a10 dark:focus-within:border-gray-a10 grid h-6 min-w-10 shrink-0 cursor-pointer place-items-center rounded-full border px-2 text-xs leading-none transition-colors md:h-7 md:min-w-12 md:px-2.5 md:text-sm",
	{
		defaultVariants: {
			color: "gray",
		},
		variants: {
			color: {
				gray: "border-gray7 bg-chip-bg text-gray12 focus-within:border-gray8 focus-within:bg-gray3 hover:border-gray8 hover:bg-gray3 dark:bg-gray-a3",
				primary: "border-gray12 bg-gray12 text-gray1 focus-visible:bg-gray-a11",
			},
		},
	}
);

type ChipProps = VariantProps<typeof chipStyles> & {
	children: ReactNode;
	className?: string | undefined;
	asChild?: boolean;
	ref?: Ref<HTMLButtonElement>;
};

export default function Chip({
	ref,
	color,
	children,
	asChild,
	className,
}: ChipProps) {
	const Comp = asChild ? Slot : "button";

	return (
		<Comp className={twMerge(chipStyles({ className, color }))} ref={ref}>
			{children}
		</Comp>
	);
}
