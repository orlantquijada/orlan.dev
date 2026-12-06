import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { twMerge } from "tailwind-merge";
import type { NoteFrontmatter } from "@/lib/notes";
import { getViewTransitionName } from "@/lib/notes";
import { noteCardStyles } from "./styles";

export type NoteCardProps = NoteFrontmatter & {
	href: string;
};

export default function NoteCard(props: NoteCardProps) {
	const { title, description, href } = props;

	return (
		<a className={twMerge(noteCardStyles())} href={href}>
			<h3 className="font-medium">{title}</h3>
			{description ? (
				<p className="text-gray10 dark:text-gray11 text-sm">{description}</p>
			) : null}
		</a>
	);
}

export type MotionNoteCardProps = NoteCardProps & {
	selected: boolean;
	isSelecting: boolean;
};

// ! temp solution cause i dont want a motion component wrapper div
// e.g. <motion.div><NoteCard/></motion.div>
export function MotionNoteCard(props: MotionNoteCardProps) {
	const { title, description, href, selected, isSelecting, wip } = props;

	return (
		<motion.a
			animate={isSelecting ? { opacity: selected ? 1 : 0.3 } : {}}
			className={twMerge(
				noteCardStyles({
					className: "will-change-[opacity,transform]",
					stripes: wip,
				})
			)}
			href={href}
			layoutId={title}
		>
			<h2
				className="font-medium"
				style={
					{
						viewTransitionName: getViewTransitionName(title),
					} as CSSProperties
				}
			>
				{title}
			</h2>
			{description ? (
				<p className="text-gray10 dark:text-gray11 text-sm">{description}</p>
			) : null}
		</motion.a>
	);
}
