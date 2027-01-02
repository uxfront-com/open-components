import type { ChangelogCollectionItem } from "@nuxt/content";

/**
 * An entry's `link` as the links ChangelogEntry shows after its notes, on
 * /changelog and on the entry's own page: one link, or none.
 */
export function changelogLinks({ link }: Pick<ChangelogCollectionItem, "link">) {
	return link ? [{ ...link, icon: "i-lucide-book-open" }] : [];
}
