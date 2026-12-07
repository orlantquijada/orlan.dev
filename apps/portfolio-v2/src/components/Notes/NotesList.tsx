import { useStore } from "@nanostores/react";
import { LayoutGroup } from "motion/react";
import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { NoteFrontmatter } from "@/lib/notes";
import { $selectedTags } from "@/stores/notes";
import { MotionNoteCard } from "../NoteCard/NoteCard";
import styles from "./styles.module.css";

type Props = {
	notes: Array<NoteFrontmatter & { href: string }>;
};

// Estimated grid card height plus its bottom margin, in px. Only the server
// render uses it, until useFitGridHeight measures the real columns. Erring
// tall leaves a gap below the grid; erring short would spill a fourth column.
const EST_CARD_HEIGHT = 160;

export default function NotesList({ notes }: Props) {
	const _selectedTags = useStore($selectedTags);
	const listRef = useFitGridHeight();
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
			ref={listRef}
			style={
				{
					"--md-height": `${Math.ceil(notes.length / 3) * EST_CARD_HEIGHT}px`,
					"--sm-height": `${Math.ceil(notes.length / 2) * EST_CARD_HEIGHT}px`,
				} as CSSProperties
			}
		>
			<LayoutGroup>
				{sorted.map((note) => (
					<MotionNoteCard {...note} dimmed={!isMatch(note)} key={note.title} />
				))}
			</LayoutGroup>
		</div>
	);
}

// The grid is a wrapping flex column, so its height decides where each column
// breaks. Child i sits in column i % cols (see styles.module.css), so set
// --fit-height to the tallest column. Only the grid view reads it. Re-runs
// after every render (filtering reorders cards), when the list or a card
// resizes, and when the list | grid toggle flips <html data-notes-view>.
function useFitGridHeight() {
	const ref = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const list = ref.current;
		if (!list) {
			return;
		}

		const fit = () => {
			const cols = getColumnCount();
			const cards = [...list.children] as HTMLElement[];
			const heights = Array.from({ length: cols }, (_, col) =>
				cards
					.filter((_card, i) => i % cols === col)
					.reduce((sum, card) => sum + getOuterHeight(card), 0)
			);
			list.style.setProperty(
				"--fit-height",
				`${Math.ceil(Math.max(...heights))}px`
			);
		};

		fit();
		const resize = new ResizeObserver(fit);
		resize.observe(list);
		for (const card of list.children) {
			resize.observe(card);
		}
		const view = new MutationObserver(fit);
		view.observe(document.documentElement, {
			attributeFilter: ["data-notes-view"],
		});
		return () => {
			resize.disconnect();
			view.disconnect();
		};
	});

	return ref;
}

// Must match the breakpoints in styles.module.css.
function getColumnCount() {
	if (matchMedia("(min-width: 768px)").matches) {
		return 3;
	}
	if (matchMedia("(min-width: 640px)").matches) {
		return 2;
	}
	return 1;
}

function getOuterHeight(element: HTMLElement) {
	return (
		element.offsetHeight +
		Number.parseFloat(getComputedStyle(element).marginBottom)
	);
}
