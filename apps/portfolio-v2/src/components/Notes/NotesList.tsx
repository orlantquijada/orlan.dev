import { useStore } from "@nanostores/react";
import { LayoutGroup } from "motion/react";
import type { NoteFrontmatter } from "@/lib/notes";
import { $selectedTags } from "@/stores/notes";
import { MotionNoteCard } from "../NoteCard/NoteCard";

type Props = {
	notes: Array<NoteFrontmatter & { href: string }>;
};

export default function NotesList({ notes }: Props) {
	const _selectedTags = useStore($selectedTags);
	const isSelecting = Boolean(_selectedTags.length);
	const isMatch = (note: NoteFrontmatter) =>
		isSelecting && _selectedTags.every((tag) => note.tags.includes(tag));

	// Matching notes move to the top.
	const sorted = [
		...notes.filter(isMatch),
		...notes.filter((note) => !isMatch(note)),
	];

	return (
		<div className="divide-gray-a4 mt-8 flex flex-col divide-y md:mt-14">
			<LayoutGroup>
				{sorted.map((note) => (
					<MotionNoteCard
						{...note}
						isSelecting={isSelecting}
						key={note.title}
						selected={isMatch(note)}
					/>
				))}
			</LayoutGroup>
		</div>
	);
}
