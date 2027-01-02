// What the components are for, in the order the sidebar, the header's menu and the
// components hub (content/docs/3.components/index.md) list them. A component names
// its own in its Overview's frontmatter, under `navigation.category`. The MCP server
// (mcp/) reads them too, to check each component's and to tell agents.
export const CATEGORIES = [
	"Layout",
	"Actions",
	"Forms",
	"Data display",
	"Feedback",
	"Navigation",
	"Overlays",
] as const;

export type Category = (typeof CATEGORIES)[number];
