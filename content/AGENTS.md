# AGENTS.md

This guide covers `content/`: the standard in `docs/`, the changelog in `changelog/` and the blog in `blog/`. Read the root [`AGENTS.md`](../AGENTS.md) first, since its rules and its [Writing the docs](../AGENTS.md#writing-the-docs) hold here too. This file adds what's only about the markdown.

## Markdown conventions

The MCP server reads the same markdown as the site, and knows less MDC syntax than Docus does. Content it can't read doesn't fail the build, but `pnpm test` fails on most of it, so keep to these:

- Every page has a `title` and a `description`, and a file name that's unique across `content/docs/` once its number is dropped. The parts of a split page, below, count as one page, and a component's `5.accessibility.md` counts as `button-checklist`, after its component.
- Every description runs 70 to 160 characters, the length search results show. Where a page's `description` runs longer, give it a shorter `seo.description`.
- Every layer page has a `seo.title` that names its component in at most 42 characters, like "Checkbox Group - Developer Experience (DX)", since its `title` is only its layer and the site adds " - Open Components". Every Overview has a `seo.title` of `Accessible <title> - Guidelines`, like "Accessible Button - Guidelines", since people search for "accessible button" and its `title` is only the component's name. A `seo.title` is in title case, unlike a heading, so it reads like the layers' names in the titles beside it. Its markdown copy and its `llms.txt` link keep that name, "Button", because the MCP server heads the whole page with it. `pnpm check-seo` fails on a title or description that's too long or used twice.
- Number the folders and the pages outside `3.components/` to order them in the sidebar, and leave component folders without one, like `3.components/card/`, so the sidebar lists them by category, then by name. It sorts file names as text, which would put a `10.` before a `2.`, and two component branches open at once would reach for the same number.
- Every component's Overview has a `navigation.category`, one of the seven in `app/data/categories.ts`, like `category: Actions`. It groups the component in the sidebar and in the MCP server's `list-components`, never in its URL. `pnpm test` fails when it's missing or isn't one of them.
- Every component page is split into parts, like the Button's in `3.components/button/`, which stays the model: its Overview in `index.md`, with link cards to the parts, and a page per layer, numbered to set their order inside the folder. A part's `title` is the heading it has on the whole page, its `before` names the Overview's section it goes before, and its headings sit a level higher. After its sections come its rules table, under `## UI Checklist` and so on, then its questions, if it has any, under `## FAQ`. Agents still read one page, which `server/lib/raw.ts` joins back together with one Checklist and one FAQ, and links from before the split go on to the right part (`app/middleware/split-pages.global.ts`). [The docs](../.github/CONTRIBUTING.md#the-docs) has the details.
- Headings are plain text and inline code, with no links, emphasis, HTML, components or `{#id}`.
- Use block components, `:roadmap-check` and `{external=""}` on links, and nothing else inline, like `:badge[New]`.
- Link to generated files, like `/raw/…` and `/llms.txt`, with `{external=""}`, or the router shows the 404 page.
- Link within the docs by absolute path, even on the same page, as in `/docs/components/button#checklist`.
- Put headings above a `::framework-switcher`, never inside it. Inside a live example, nest the switcher with the same number of colons as the example (`::`), or its slots go to the example.
- Avoid Nuxt UI callouts like `::tip` and `::note`, whose text fails contrast in light mode.

## Things that change together

These pages feed the MCP server, the generated checklists and the components hub, so some changes here need another in the same pull request. The root file lists the rest.

- **Checklists.** Rules are rows of the tables under `### UI rules`, `### UX rules`, `### DX rules` and `### AX rules` (on a split page, `## UI Checklist` and so on, on each layer's page after its sections and before its FAQ: the join turns them back into `### UI rules`), with the columns Rule, Level, Scope, Requirement, Basis and Check, named exactly that. Every rule ID is unique, every rule has a Basis and every Check is one `mcp/lib/rules.ts` knows, or `pnpm test` fails.
- **Accessibility checklists.** Each component's folder holds its checklist, `5.accessibility.md`, built from its Checklist tables by `server/lib/checklists.ts`: every rule whose Basis names WCAG, WAI-ARIA or the APG, with the WCAG 2.2 criteria it cites, named from `server/lib/wcag.ts`. Its number lists it after the layers in the sidebar, but it isn't a part of the split page, so agents read it on its own. Never edit one by hand. After a rule, a component or a criterion changes, run `pnpm test server/lib/checklists.test.ts -u` to write them again, and `pnpm test` fails until you do.
- **Contracts.** A contract is the YAML block under a page's `### Described`. When it gains a field, add it to `public/schemas/contract.json` in the same change, since `pnpm test` validates every contract against it.
- **A component that ships.** Its Roadmap row becomes `:roadmap-check{shipped}`, it gets a changelog entry, its Overview gets a category, and it gets a card on the components hub, `content/docs/3.components/index.md`, in that category's section, by name, with a preview and links to its Overview and each of its layers. `pnpm test` fails until it does.

## Reviewing a component page

Every Checklist rule has prose above it that says why, the Described contract matches the reference implementation's props, events and slots, examples render in the live preview, and the page reads well in a screenshot.
