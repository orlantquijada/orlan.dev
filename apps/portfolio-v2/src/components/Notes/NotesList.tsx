import { useStore } from "@nanostores/react";
import type { NoteFrontmatter } from "@/lib/notes";
import { $selectedTags } from "@/stores/notes";
import { MotionNoteCard } from "../NoteCard/NoteCard";
import styles from "./styles.module.css";

type Props = {
	notes: Array<NoteFrontmatter & { href: string }>;
};

// Notes stay in place when tags are selected; the ones that don't match fade
// back. Moving matches to the top sent every row or card flying at once.
export default function NotesList({ notes }: Props) {
	const _selectedTags = useStore($selectedTags);

	return (
		<div
			className={`divide-gray-a4 mt-6 flex flex-col divide-y md:mt-10 ${styles.list}`}
		>
			{notes.map((note) => (
				<MotionNoteCard
					{...note}
					dimmed={!_selectedTags.every((tag) => note.tags.includes(tag))}
					key={note.title}
				/>
			))}
		</div>
	);
}
