import { useStore } from "@nanostores/react";
import { LayoutGroup } from "motion/react";
import { twMerge } from "tailwind-merge";
import type { NoteFrontmatter } from "@/lib/notes";
import { $selectedTags } from "@/stores/notes";
import { MotionNoteCard } from "../NoteCard/NoteCard";

type Note = NoteFrontmatter & { selected: boolean; href: string };
type Props = {
	className?: string;
	notes: Omit<Note, "selected">[];
};

export default function NotesList(props: Props) {
	const { notes, className } = props;
	const _selectedTags = useStore($selectedTags);

	const isSelecting = Boolean(_selectedTags.length);

	const filtered: Note[] = [];
	const rest: Note[] = [];
	for (const note of notes) {
		if (
			isSelecting &&
			_selectedTags.every((selectedTag) => note.tags.includes(selectedTag))
		) {
			filtered.push({ ...note, selected: true });
		} else {
			rest.push({ ...note, selected: false });
		}
	}

	return (
		<div
			className={twMerge("grid gap-3 sm:grid-cols-2 md:grid-cols-3", className)}
		>
			<LayoutGroup>
				{filtered.map((note) => (
					<MotionNoteCard
						{...note}
						isSelecting={isSelecting}
						key={note.title}
					/>
				))}
				{rest.map((note) => (
					<MotionNoteCard
						{...note}
						isSelecting={isSelecting}
						key={note.title}
					/>
				))}
			</LayoutGroup>
		</div>
	);
}
