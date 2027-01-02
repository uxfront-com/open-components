// @vitest-environment node
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { docsPath } from "../../server/lib/raw";
import { MCP_DOCS_URL } from "../data/site";
import { CHECKLIST_URL, REVIEW } from "../data/tools";

const DOCS = "content/docs";

/** The source of the docs page at `url`, or undefined when no page has that address. */
function pageAt(url: string): string | undefined {
	const file = globSync("**/*.md", { cwd: DOCS }).find((path) => docsPath(path) === url);
	return file && readFileSync(join(DOCS, file), "utf8");
}

describe("the homepage's Tools section", () => {
	it.each([MCP_DOCS_URL, CHECKLIST_URL])("links to a docs page: %s", (url) => {
		expect(pageAt(url)).toBeDefined();
	});

	it.each(REVIEW)("shows $rule as the checklist has it", ({ rule, criterion, level }) => {
		const row = pageAt(CHECKLIST_URL)
			?.split("\n")
			.find((line) => line.startsWith(`| [\`${rule}\`]`));
		// A criterion's cell reads `[1.4.3 Contrast (Minimum)](https://…) (AA)`.
		const [, cited] = row?.split(`[${criterion} `) ?? [];
		expect(cited?.match(/\]\([^)]+\) \((A+)\)/)?.[1]).toBe(level);
	});
});
