import type { CollectionEntry } from "astro:content";

export type TagGraphMap = Map<string, Set<string>>;
export type NoteFrontmatter = CollectionEntry<"notes">["data"];

export function buildTagGraph(...noteTags: string[][]): TagGraphMap {
	const tagGraph: TagGraphMap = new Map();

	for (const tags of noteTags) {
		for (const tag of tags) {
			if (!tagGraph.has(tag)) {
				tagGraph.set(tag, new Set());
			}

			const relatedTags = tagGraph.get(tag);

			for (const relatedTag of tags) {
				if (relatedTag !== tag) {
					relatedTags?.add(relatedTag);
				}
			}
		}
	}

	return tagGraph;
}

export function intersectionSet<T>(s1: Set<T>, s2: Set<T>): Set<T> {
	return new Set([...s1].filter((x) => s2.has(x)));
}

// Node Neighborhood Intersection
// http://olizardo.bol.ucla.edu/classes/soc-111/lessons-winter-2022/2-lesson-graph-theory.html#node-neighborhood-intersection
export function getNeighborhoodsIntersection(
	graph: TagGraphMap,
	nodes: string[]
) {
	if (nodes.length === 0) {
		return [];
	}

	let intersection = graph.get(nodes[0] as string) as Set<string>;
	for (const node of nodes) {
		intersection = intersectionSet(
			intersection,
			graph.get(node) as Set<string>
		);
	}

	return [...intersection].filter((tag) => {
		const tags = graph.get(tag);
		return nodes.every((node) => tags?.has(node));
	});
}

// Build a valid CSS custom-ident from a note title for view-transition-name.
// Any non-alphanumeric run collapses to a single dash; the `note-` prefix
// guarantees the result never starts with a digit (which is illegal for a
// custom-ident). All call sites use this fn, so old/new pages stay matched.
export function getViewTransitionName(title: NoteFrontmatter["title"]) {
	const slug = title
		.toLowerCase()
		.replace(/[^a-z0-9]+/gu, "-")
		.replace(/^-+|-+$/gu, "");
	return `note-${slug}`;
}
