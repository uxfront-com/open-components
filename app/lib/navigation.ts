import type { ContentNavigationItem } from "@nuxt/content";

import { CATEGORIES } from "../data/categories";

// The section whose pages carry no number, so they're listed by category and name
// (content/AGENTS.md, "Markdown conventions").
const COMPONENTS = "/docs/components";

/**
 * The docs' navigation with the components grouped by category, and by name in each,
 * which the sidebar, the header's menu (DocsNavigation.vue) and the links to the
 * previous and next pages (UContentSurround.vue) all read, so they list the pages the
 * same way.
 * Nuxt Content orders pages by file path, which puts a page split into a folder,
 * like `checkbox/`, after a page whose name starts with the folder's, like
 * `checkbox-group.md`, since `-` comes before `/`. The other sections, and the
 * parts of a split page, are numbered, so they keep Nuxt Content's order. The
 * section's own page, the components hub (content/docs/3.components/index.md),
 * comes first whatever its title, so renaming it in the sidebar can't move it in
 * among the categories. It returns a new tree, since the one it's given is Docus's.
 */
export function sortNavigation(
	navigation: Array<ContentNavigationItem>,
): Array<ContentNavigationItem> {
	return navigation.map((item) => {
		if (!item.children) {
			return item;
		}
		const children =
			item.path === COMPONENTS ? groupByCategory(item.children) : sortNavigation(item.children);
		return { ...item, children };
	});
}

const hubFirst = (a: ContentNavigationItem, b: ContentNavigationItem) =>
	Number(b.path === COMPONENTS) - Number(a.path === COMPONENTS);

// The hub, then a group per category, in the categories' order. A component whose
// category is missing or unknown, which `pnpm test` fails on (mcp/lib/standard.ts),
// comes between the two, so it's never lost.
function groupByCategory(components: Array<ContentNavigationItem>): Array<ContentNavigationItem> {
	const sorted = [...components].sort(
		(a, b) => hubFirst(a, b) || a.title.localeCompare(b.title, "en"),
	);
	const groups = CATEGORIES.map((category) => ({
		title: category,
		// A category has no page, so no URL: its path only tells it apart from the others.
		path: `${COMPONENTS}#${category}`,
		stem: category,
		page: false as const,
		children: sorted.filter((component) => component.category === category),
	})).filter((group) => group.children.length);
	const grouped = new Set(groups.flatMap((group) => group.children));
	return [...sorted.filter((component) => !grouped.has(component)), ...groups];
}

/**
 * The pages before and after `path` in `navigation`, or `null` where there's none,
 * found the way Nuxt Content's queryCollectionItemSurroundings() finds them in its
 * own order: every page in the order the navigation lists them, where a folder
 * with a page of its own, like the Button's Overview, is that page.
 */
export function findSurround(
	navigation: Array<ContentNavigationItem>,
	path: string,
): [ContentNavigationItem | null, ContentNavigationItem | null] {
	const pages = flatten(navigation);
	const index = pages.findIndex((page) => page.path === path);
	if (index === -1) {
		return [null, null];
	}
	return [pages[index - 1] ?? null, pages[index + 1] ?? null];
}

// As Nuxt Content's flattedData(), which its package doesn't export.
function flatten(navigation: Array<ContentNavigationItem>): Array<ContentNavigationItem> {
	return navigation.flatMap((item) => {
		const children = item.children ? flatten(item.children) : [];
		if (item.page === false || children.some((child) => child.path === item.path)) {
			return children;
		}
		return [{ ...item, children: undefined }, ...children];
	});
}
