import type { VariantProps } from "cva";
import { cva } from "cva";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import styles from "./Button.module.css";

const variants = cva(
	[
		"border-gray7 bg-gray1 dark:border-gray6 h-10 cursor-pointer rounded-lg border px-3",
		styles.button,
	],
	{
		compoundVariants: [
			{
				className: "hover:dark:bg-gray-a5",
				translucent: true,
				withAnimations: true,
			},
		],
		defaultVariants: {
			translucent: false,
			withAnimations: true,
		},
		variants: {
			translucent: {
				false: "dark:bg-gray3",
				true: "bg-chip-bg dark:bg-gray-a3",
			},
			withAnimations: {
				true: "hover:bg-gray1 hover:dark:bg-gray5 transition-all ease-out active:scale-97 active:opacity-75",
			},
		},
	}
);

type ButtonVariants = VariantProps<typeof variants> & {
	className?: string | undefined;
};

export const buttonStyles = (props: ButtonVariants) => twMerge(variants(props));

export function Button({
	className,
	translucent,
	withAnimations,
	...props
}: ComponentProps<"button"> & ButtonVariants) {
	return (
		<button
			{...props}
			className={buttonStyles({ className, translucent, withAnimations })}
		/>
	);
}
