import { formatDate } from "@repo/utils";
import { motion } from "motion/react";
import type { NoteFrontmatter } from "@/lib/notes";
import { getViewTransitionName } from "@/lib/notes";

type NoteCardProps = NoteFrontmatter & {
	href: string;
};

// One note per row: title and date on one line, then the description if there
// is one. Phones give the description the full row width.
const rowClass =
	"group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 py-3";

function NoteRow({ title, description, publishedAt }: NoteCardProps) {
	return (
		<>
			<span
				className="text-gray12 decoration-gray-a8 font-medium underline-offset-4 group-hover:underline"
				style={{ viewTransitionName: getViewTransitionName(title) }}
			>
				{title}
			</span>
			<time
				className="text-gray11 text-xs whitespace-nowrap tabular-nums md:text-sm"
				dateTime={publishedAt.toISOString()}
			>
				{formatDate(publishedAt)}
			</time>
			{description ? (
				<span className="text-gray11 col-span-2 text-sm md:col-span-1">
					{description}
				</span>
			) : null}
		</>
	);
}

export default function NoteCard(props: NoteCardProps) {
	return (
		<a className={rowClass} href={props.href}>
			<NoteRow {...props} />
		</a>
	);
}

type MotionNoteCardProps = NoteCardProps & {
	selected: boolean;
	isSelecting: boolean;
};

export function MotionNoteCard(props: MotionNoteCardProps) {
	const { href, selected, isSelecting, title } = props;

	return (
		<motion.a
			animate={isSelecting ? { opacity: selected ? 1 : 0.3 } : {}}
			className={`${rowClass} will-change-[opacity,transform]`}
			href={href}
			layoutId={title}
		>
			<NoteRow {...props} />
		</motion.a>
	);
}
