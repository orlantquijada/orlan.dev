import { useStore } from "@nanostores/react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import type { ComponentProps, Ref } from "react";
import { useCallback, useEffect } from "react";
import { useHasMounted } from "@/hooks/useHasMounted";
import Close from "@/icons/cross.svg?react";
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
import Chip from "../Chip/Chip";

import styles from "./styles.module.css";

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
			{/* One row: it scrolls sideways to the screen edge on phones (the
			    right padding is as wide as the fade) and fits the column on
			    desktop. */}
			<div
				className="-mx-6 mt-5 flex [scrollbar-width:none] gap-2 overflow-x-auto [mask-image:linear-gradient(to_left,transparent,#000_2.5rem)] px-6 py-1 pr-10 md:mx-0 md:flex-wrap md:gap-1.5 md:overflow-visible md:[mask-image:none] md:px-0"
				data-tags-ready={hasRemounted && hasMounted}
			>
				<AnimatePresence mode="popLayout">
					{isSelecting ? (
						<Chip asChild>
							<motion.button
								animate={{ opacity: 1 }}
								aria-label="Clear selected tags"
								initial={{ opacity: 0 }}
								onClick={clearTags}
							>
								<Close className={styles.icon} />
							</motion.button>
						</Chip>
					) : (
						<Chip asChild color="primary">
							<motion.span exit={{ opacity: 0 }}>all</motion.span>
						</Chip>
					)}

					{_selectedTags.map((tag, index) =>
						index === 0 ? (
							<Tag
								key={tag}
								layoutId={tag}
								style={{ zIndex: 5 - index }}
								tag={tag}
							/>
						) : (
							<Tag
								custom={index}
								key={tag}
								layoutId={tag}
								style={{
									justifyContent: "flex-end",
									marginLeft: -32,

									paddingLeft: 36,
									zIndex: 5 - index,
								}}
								tag={tag}
							/>
						)
					)}

					{isSelecting
						? visibleTags.map((tag) => (
								<Tag
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									initial={{ opacity: initialOpacity }}
									key={tag}
									layoutId={tag}
									tag={tag}
								/>
							))
						: tags.map((tag) => (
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

type TagProps = { tag: string; ref?: Ref<HTMLButtonElement> } & ComponentProps<
	typeof motion.button
>;

const Tag = (props: TagProps) => {
	const { tag, ref, ...rest } = props;
	const _selectedTags = useStore($selectedTags);
	const isSelected = _selectedTags.includes(tag);
	const handleTagClick = useCallback(() => {
		if (isSelected) {
			removeTag(tag);
		} else {
			addTag(tag);
		}
	}, [isSelected, tag]);

	return (
		<Chip
			asChild
			className="will-change-[opacity,transform]"
			color={isSelected || tag === "all" ? "primary" : "gray"}
			key={tag}
		>
			<motion.button
				{...rest}
				aria-pressed={isSelected}
				className={_selectedTags.length > 1 ? styles.chip : ""}
				data-selected={isSelected}
				onClick={handleTagClick}
				ref={ref}
				style={{
					// fix to distorition on animation (border-radius distorts if size animates)
					// solution is to set style inline
					borderRadius: 999,
					...rest.style,
				}}
			>
				<motion.span layout>{tag}</motion.span>
			</motion.button>
		</Chip>
	);
};
