// @vitest-environment node
import { describe, expect, it } from "vitest";

import { changelogLinks } from "./changelog";

describe("changelogLinks", () => {
	it("shows an entry's own link, with the book icon before its label", () => {
		const link = { label: "Read the Input page", to: "/docs/components/input" };

		expect(changelogLinks({ link })).toEqual([{ ...link, icon: "i-lucide-book-open" }]);
	});

	it("shows no link for an entry that has none", () => {
		expect(changelogLinks({})).toEqual([]);
	});
});
