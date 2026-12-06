import { useStore } from "@nanostores/react";
import { cva } from "cva";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import type { ComponentProps } from "react";
import { useCallback, useEffect } from "react";
import { useHasMounted } from "@/hooks/useHasMounted";
import Close from "@/icons/cross.svg?react";
import { cn } from "@/lib/general";
import type { TagGraphMap } from "@/lib/notes";
import { getNeighborhoodsIntersection } from "@/lib/notes";
import {
	$selectedTags,
	addTag,
	clearTags,
	initTagsFromURL,
	removeTag,
	syncTagsToURL,
} from "@/stores/notes";

import styles from "./styles.module.css";

const chipStyles = cva(
	"dark:border-gray-a6 dark:hover:border-gray-a10 dark:focus-within:border-gray-a10 relative isolate grid h-6 min-w-10 shrink-0 cursor-pointer place-items-center rounded-full border px-2 text-xs leading-none transition-colors md:h-7 md:min-w-12 md:px-2.5 md:text-sm",
	{
		defaultVariants: {
			color: "gray",
		},
		variants: {
			color: {
				gray: "border-gray7 bg-chip-bg text-gray12 focus-within:border-gray8 focus-within:bg-gray3 hover:border-gray8 hover:bg-gray3 dark:bg-gray-a3",
				// The leading chip ("all", or the first selected tag) draws its fill
				// with the shared <Highlight>. Its text turns light after a beat, so
				// it stays readable until the highlight has glided under it.
				leading:
					"text-gray1 border-transparent delay-100 dark:border-transparent",
				primary: "border-gray12 bg-gray12 text-gray1 focus-visible:bg-gray-a11",
			},
		},
	}
);

// One dark fill shared by "all" and the first selected tag. Motion's layoutId
// glides it to whichever chip leads after a click.
function Highlight() {
	return (
		<motion.span
			aria-hidden
			className="bg-gray12 absolute -inset-px -z-10"
			layoutId="tag-highlight"
			style={{ borderRadius: 999 }}
		/>
	);
}

type Props = {
	hasRemounted: boolean;
	tags: string[];
	tagsGraph: TagGraphMap;
};

export default function NoteTagsList(props: Props) {
	const { hasRemounted, tags, tagsGraph } = props;
	const _selectedTags = useStore($selectedTags);
	const isSelecting = Boolean(_selectedTags.length);

	const visibleTags = getNeighborhoodsIntersection(tagsGraph, _selectedTags);

	// Chips that appear after mount fade in; the server-rendered ones don't.
	const hasMounted = useHasMounted();
	const initialOpacity = hasMounted ? 0 : 1;

	useTagsUrlSync(tags);

	return (
		<LayoutGroup>
			<div
				className="mt-5 flex flex-wrap gap-2 py-1 md:gap-1.5"
				data-tags-ready={hasRemounted && hasMounted}
			>
				<AnimatePresence mode="popLayout">
					{isSelecting ? (
						<motion.button
							animate={{ opacity: 1 }}
							aria-label="Clear selected tags"
							className={chipStyles()}
							initial={{ opacity: 0 }}
							onClick={clearTags}
						>
							<Close className={styles.icon} />
						</motion.button>
					) : (
						<motion.span
							className={chipStyles({ color: "leading" })}
							exit={{ opacity: 0 }}
						>
							<Highlight />
							all
						</motion.span>
					)}

					{/* Selected tags overlap, each tucked under the one before it. */}
					{_selectedTags.map((tag, index) => (
						<Tag
							isLeading={index === 0}
							key={tag}
							layoutId={tag}
							style={
								index === 0
									? { zIndex: 5 }
									: {
											justifyContent: "flex-end",
											marginLeft: -32,
											paddingLeft: 36,
											zIndex: 5 - index,
										}
							}
							tag={tag}
						/>
					))}

					{(isSelecting ? visibleTags : tags).map((tag) => (
						<Tag
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							initial={{ opacity: initialOpacity }}
							key={tag}
							layoutId={tag}
							tag={tag}
						/>
					))}
				</AnimatePresence>
			</div>
		</LayoutGroup>
	);
}

// Two-way sync between `?tags=` in the URL and the $selectedTags store:
// seed the store from the URL on mount and after every ClientRouter navigation
// (astro:page-load), and write the store back to the URL whenever it changes.
function useTagsUrlSync(validTags: string[]) {
	useEffect(() => {
		// Seed first so the immediate subscribe() callback below writes the
		// URL-derived value back (a no-op) instead of clobbering it with [].
		initTagsFromURL(validTags);

		const reseed = () => initTagsFromURL(validTags);
		document.addEventListener("astro:page-load", reseed);

		const unsubscribe = $selectedTags.subscribe(() => syncTagsToURL());

		return () => {
			document.removeEventListener("astro:page-load", reseed);
			unsubscribe();
			// The store outlives the island across ClientRouter navigations. Reset it
			// (after unsubscribing, so the next page's URL isn't touched) so the next
			// /notes visit hydrates with no selection, matching the server HTML.
			clearTags();
		};
	}, [validTags]);
}

function Tag({
	isLeading = false,
	tag,
	...props
}: { isLeading?: boolean; tag: string } & ComponentProps<
	typeof motion.button
>) {
	const _selectedTags = useStore($selectedTags);
	const isSelected = _selectedTags.includes(tag);
	const handleClick = useCallback(() => {
		if (isSelected) {
			removeTag(tag);
		} else {
			addTag(tag);
		}
	}, [isSelected, tag]);

	let color: "gray" | "leading" | "primary" = isSelected ? "primary" : "gray";
	if (isLeading) {
		color = "leading";
	}

	return (
		<motion.button
			{...props}
			aria-pressed={isSelected}
			className={cn(
				chipStyles({
					className: "will-change-[opacity,transform]",
					color,
				}),
				_selectedTags.length > 1 && styles.chip
			)}
			data-selected={isSelected}
			onClick={handleClick}
			style={{
				// An inline radius keeps the corners round while the size animates.
				borderRadius: 999,
				...props.style,
			}}
		>
			{isLeading ? <Highlight /> : null}
			<motion.span layout>{tag}</motion.span>
		</motion.button>
	);
}
