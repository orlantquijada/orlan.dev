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
	const isMatch = (note: NoteFrontmatter) =>
		_selectedTags.every((tag) => note.tags.includes(tag));

	// Matching notes move to the top; the rest follow, dimmed.
	const sorted = [
		...notes.filter(isMatch),
		...notes.filter((note) => !isMatch(note)),
	];

	return (
		<div
			className={`divide-gray-a4 mt-6 flex flex-col divide-y md:mt-10 ${styles.list}`}
		>
			<LayoutGroup>
				{sorted.map((note) => (
					<MotionNoteCard {...note} dimmed={!isMatch(note)} key={note.title} />
				))}
			</LayoutGroup>
		</div>
	);
}
