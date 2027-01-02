// @vitest-environment node
import type { ContentNavigationItem } from "@nuxt/content";
import { describe, expect, it } from "vitest";

import { findSurround, sortNavigation } from "./navigation";

// A page, and a folder split into an Overview and its parts, as Nuxt Content's
// navigation lists them.
const page = (path: string, title: string): ContentNavigationItem => ({ path, title, stem: path });
// A component's entry with the category its Overview declares, which Nuxt Content
// copies from the page's `navigation`.
const component = (category: string, item: ContentNavigationItem): ContentNavigationItem => ({
	...item,
	category,
});
const folder = (
	path: string,
	title: string,
	...parts: Array<ContentNavigationItem>
): ContentNavigationItem => ({
	path,
	title,
	stem: path,
	children: [page(path, "Overview"), ...parts],
});
const section = (
	path: string,
	title: string,
	...children: Array<ContentNavigationItem>
): ContentNavigationItem => ({
	path,
	title,
	stem: path,
	page: false,
	children,
});

const checkbox = component(
	"Forms",
	folder(
		"/docs/components/checkbox",
		"Checkbox",
		page("/docs/components/checkbox/ui", "User Interface"),
		page("/docs/components/checkbox/ax", "Agentic Experience"),
	),
);

// The docs in Nuxt Content's order, by file path, which puts `checkbox-group`
// before `checkbox/index`, since `-` comes before `/`.
const docs = (checkboxGroup: ContentNavigationItem) => [
	section(
		"/docs",
		"Docs",
		section(
			"/docs/getting-started",
			"Getting started",
			page("/docs/getting-started/introduction", "Introduction"),
			page("/docs/getting-started/roadmap", "Roadmap"),
		),
		section(
			"/docs/foundations",
			"Foundations",
			page("/docs/foundations/design-tokens", "Design Tokens"),
		),
		section(
			"/docs/components",
			"Components",
			component("Layout", page("/docs/components/app-layout", "App Layout")),
			component(
				"Actions",
				folder(
					"/docs/components/button",
					"Button",
					page("/docs/components/button/ui", "User Interface"),
				),
			),
			component("Data display", page("/docs/components/card", "Card")),
			component("Forms", checkboxGroup),
			checkbox,
			component("Overlays", page("/docs/components/dialog", "Dialog")),
			component("Layout", page("/docs/components/splitter", "Splitter")),
		),
	),
];

// The docs with the components hub, the Components section's own page
// (content/docs/3.components/index.md), which Nuxt Content lists first, by file path,
// under whatever title its sidebar shows.
const withHub = (title: string) =>
	docs(page("/docs/components/checkbox-group", "Checkbox Group")).map((root) => ({
		...root,
		children: root.children?.map((child) =>
			child.path === "/docs/components"
				? {
						...child,
						page: undefined,
						children: [page("/docs/components", title), ...(child.children ?? [])],
					}
				: child,
		),
	}));

const titles = (items: Array<ContentNavigationItem> = []) => items.map(({ title }) => title);
// The Components section as it reads in the sidebar: a category as its name and its
// components' titles, and a link as its title.
const components = (navigation: Array<ContentNavigationItem>) =>
	at(navigation, "/docs/components")?.children?.map((item) =>
		item.page === false ? [item.title, titles(item.children)] : item.title,
	);
const at = (
	navigation: Array<ContentNavigationItem>,
	path: string,
): ContentNavigationItem | undefined =>
	navigation.reduce<ContentNavigationItem | undefined>(
		(found, item) =>
			found ?? (item.path === path && item.children ? item : at(item.children ?? [], path)),
		undefined,
	);

const CATEGORIES = [
	["Layout", ["App Layout", "Splitter"]],
	["Actions", ["Button"]],
	["Forms", ["Checkbox", "Checkbox Group"]],
	["Data display", ["Card"]],
	["Overlays", ["Dialog"]],
];

describe("sortNavigation", () => {
	it.each([
		["a page", page("/docs/components/checkbox-group", "Checkbox Group")],
		["a folder", folder("/docs/components/checkbox-group", "Checkbox Group")],
	])(
		"groups the components by category, in order, each by name, when the Checkbox Group is %s",
		(_, group) => {
			expect(components(sortNavigation(docs(group)))).toEqual(CATEGORIES);
		},
	);

	// A category has no page, so the sidebar must not link it.
	it("gives a category no page of its own", () => {
		const navigation = sortNavigation(withHub("Overview"));
		const groups = at(navigation, "/docs/components")?.children?.slice(1) ?? [];

		expect(groups).toHaveLength(CATEGORIES.length);
		for (const group of groups) {
			expect(group.page).toBe(false);
			expect(group.children?.some((child) => child.path === group.path)).toBe(false);
		}
	});

	// standard.test.ts fails on both, so this is only how the site reads until then.
	it.each([["none"], ["one that isn't in the list", "Nope"], ["an empty one", ""]])(
		"lists a component with %s under the hub, above the categories, so it's never lost",
		(_, category?: string) => {
			const chip = { ...page("/docs/components/chip", "Chip"), category };
			const navigation = withHub("Overview").map((root) => ({
				...root,
				children: root.children?.map((child) =>
					child.path === "/docs/components"
						? { ...child, children: [...(child.children ?? []), chip] }
						: child,
				),
			}));

			expect(components(sortNavigation(navigation))).toEqual(["Overview", "Chip", ...CATEGORIES]);
		},
	);

	it("keeps the numbered sections and the parts of a folder in the order Nuxt Content gives them", () => {
		const navigation = sortNavigation(
			docs(page("/docs/components/checkbox-group", "Checkbox Group")),
		);

		expect(titles(at(navigation, "/docs")?.children)).toEqual([
			"Getting started",
			"Foundations",
			"Components",
		]);
		expect(titles(at(navigation, "/docs/getting-started")?.children)).toEqual([
			"Introduction",
			"Roadmap",
		]);
		expect(titles(at(navigation, "/docs/components/checkbox")?.children)).toEqual([
			"Overview",
			"User Interface",
			"Agentic Experience",
		]);
	});

	it.each(["All components", "Zebra"])(
		"lists the components hub first, titled %s, then the categories",
		(title) => {
			expect(components(sortNavigation(withHub(title)))).toEqual([title, ...CATEGORIES]);
		},
	);

	it("leaves the navigation it's given as it was", () => {
		const navigation = docs(page("/docs/components/checkbox-group", "Checkbox Group"));
		sortNavigation(navigation);

		expect(components(navigation)).toEqual([
			"App Layout",
			"Button",
			"Card",
			"Checkbox Group",
			"Checkbox",
			"Dialog",
			"Splitter",
		]);
	});
});

describe("findSurround", () => {
	const navigation = sortNavigation(
		docs(page("/docs/components/checkbox-group", "Checkbox Group")),
	);
	const paths = (path: string) => findSurround(navigation, path).map((item) => item?.path ?? null);

	it("goes from one category's last page to the next one's first, and by name inside one", () => {
		expect(paths("/docs/components/button/ui")).toEqual([
			"/docs/components/button",
			"/docs/components/checkbox",
		]);
		expect(paths("/docs/components/card")).toEqual([
			"/docs/components/checkbox-group",
			"/docs/components/dialog",
		]);
		expect(paths("/docs/components/checkbox/ax")).toEqual([
			"/docs/components/checkbox/ui",
			"/docs/components/checkbox-group",
		]);
	});

	it("crosses from one section to the next, and has nothing before the first page or after the last", () => {
		expect(paths("/docs/getting-started/introduction")).toEqual([
			null,
			"/docs/getting-started/roadmap",
		]);
		expect(paths("/docs/foundations/design-tokens")).toEqual([
			"/docs/getting-started/roadmap",
			"/docs/components/app-layout",
		]);
		expect(paths("/docs/components/dialog")).toEqual(["/docs/components/card", null]);
	});

	it("goes from the Design Tokens to the components hub, and from the hub to the first category's first component", () => {
		const hub = sortNavigation(withHub("All components"));
		const around = (path: string) => findSurround(hub, path).map((item) => item?.path ?? null);

		expect(around("/docs/components")).toEqual([
			"/docs/foundations/design-tokens",
			"/docs/components/app-layout",
		]);
		expect(around("/docs/foundations/design-tokens")).toEqual([
			"/docs/getting-started/roadmap",
			"/docs/components",
		]);
		expect(around("/docs/components/app-layout")).toEqual([
			"/docs/components",
			"/docs/components/splitter",
		]);
	});
});
