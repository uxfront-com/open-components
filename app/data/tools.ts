// What the homepage's Tools section links to and shows, apart from its copy.
// app/lib/home-tools.test.ts checks all of it against the docs.

/** The checklist the section opens, as an example of the one every component has. */
export const CHECKLIST_URL = "/docs/components/button/accessibility";

/**
 * The results in the example review: rules from that checklist, each with one of
 * the WCAG criteria behind it and that criterion's level.
 */
export const REVIEW = [
	{ result: "pass", rule: "button/contrast", criterion: "1.4.3", level: "AA" },
	{ result: "pass", rule: "button/focus-visible", criterion: "2.4.7", level: "AA" },
	{ result: "fail", rule: "button/target-size", criterion: "2.5.8", level: "AA" },
	{ result: "pass", rule: "button/keyboard", criterion: "2.1.1", level: "A" },
	{ result: "pass", rule: "button/accessible-name", criterion: "4.1.2", level: "A" },
] as const;
