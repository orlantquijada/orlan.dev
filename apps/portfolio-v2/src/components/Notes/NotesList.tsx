import { useStore } from "@nanostores/react";
import { LayoutGroup } from "motion/react";
import type { NoteFrontmatter } from "@/lib/notes";
import { $selectedTags } from "@/stores/notes";
import { MotionNoteCard } from "../NoteCard/NoteCard";
import styles from "./styles.module.css";

type Props = {
	notes: Array<NoteFrontmatter & { href: string }>;
};

export default function NotesList({ notes }: Props) {
	const _selectedTags = useStore($selectedTags);
	const shown = notes.filter((note) =>
		_selectedTags.every((tag) => note.tags.includes(tag))
	);

	return (
		<div
			className={`divide-gray-a4 mt-6 flex flex-col divide-y md:mt-10 ${styles.list}`}
		>
			<LayoutGroup>
				{shown.map((note) => (
					<MotionNoteCard {...note} key={note.title} />
				))}
			</LayoutGroup>
		</div>
	);
}
