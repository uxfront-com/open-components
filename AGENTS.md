# AGENTS.md

Open Components is a standard for UI components, with guidelines for their user experience (UX), developer experience (DX) and agentic experience (AX). This repository holds the standard, as markdown in `content/docs/`, and the static Nuxt site that publishes it at https://opencomponents.dev, along with the MCP server at https://mcp.opencomponents.dev/mcp (`mcp/`) and the agent plugin (`plugins/open-components/`).

Most changes here are to the guidelines themselves, so how they read matters as much as what they say. [Writing the docs](#writing-the-docs) covers what the UXFront docs structure leaves to this repository. [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md) explains how every part of the site works, so read the section on the part you're changing.

Before you plan, build or write docs here, read the [UXFront vision](https://raw.githubusercontent.com/uxfront-com/.github/main/VISION.md). It says how Open Components, Unframework, Styleframe and Inkline connect, what each layer owns and what each docs site keeps, so you'll know whether a change belongs in the standard or in another project, and when to link rather than repeat.

## Layout

| Path | What it holds |
| --- | --- |
| `content/docs/` | The standard. Numbered files and folders set the sidebar order |
| `content/docs/3.components/<component>/5.accessibility.md` | The component's accessibility checklist, generated from its Checklist tables |
| `content/changelog/` | One entry per release of something readers will notice |
| `content/blog/` | The blog's posts, which aren't part of the standard or the MCP server |
| `app/reference/<component>/` | The tested Vue 3 reference implementations, which every page shows as code |
| `app/components/content/<component>/` | The live examples, anatomy and playground, which render the reference. A page that shows Inkline's version embeds it with `::inkline-example` instead |
| `app/data/frameworks.ts` | The frameworks, their order and their `::framework-switcher` slot names |
| `app/data/categories.ts` | The components' seven categories and their order, which the sidebar, the components hub and the MCP server follow |
| `server/lib/contract.ts`, `public/schemas/contract.json` | How a page's contract is built, and the JSON Schema it follows |
| `mcp/` | The MCP server, a Nuxt app and Cloudflare Worker of its own |
| `plugins/open-components/` | The agent plugin: its manifest, `mcp.json` and one skill per MCP prompt |
| `app/pages/index.vue` | The homepage, built on the `@uxfront/*` kit |

It's one pnpm package, not a monorepo, and it's private, so nothing here goes to npm. `pnpm build` writes the site to `dist/`, and `pnpm build:mcp` writes the MCP server's Worker to `mcp/.output/`. Neither is committed.

## Commands

Before you open a pull request, run the gate. It's everything CI runs on a pull request, in CI's order, and `pnpm test` alone takes 1 to 4 minutes, so if your shell has a time limit, run the steps one at a time:

```bash
pnpm format:check && pnpm lint && pnpm check-types && pnpm check-reference && pnpm test && pnpm build && pnpm check-seo && pnpm build:mcp && pnpm check-mcp   # the gate
```

Two things stay with CI. Lighthouse runs from `.github/workflows/lighthouse.yml`, nightly on `main` and on a pull request only when that file changes, so after a homepage change, run `pnpm build`, then `pnpm lighthouse` yourself. Cloudflare Workers Builds builds each branch's previews.

CI's `Changes` job skips the other jobs when a change touches only Markdown at the root or at the top of `.github/`, since none of them reads those files, and runs them for anything else. Its `paths` list in `.github/workflows/ci.yml` leaves out root files whose name ends in `d` and dot-folders that start with `.g`, so if you add one, add a line for it there.

While you work, the narrower commands are quicker:

```bash
pnpm install          # also runs nuxt prepare for the site and mcp/ (postinstall)
pnpm dev              # the site, on http://localhost:3000
pnpm dev:mcp          # the MCP server (mcp/port.mjs picks its port)
pnpm check-types      # tsrs on the MCP server and the plugin, then vue-tsc on the site
pnpm check-reference  # the component pages show app/reference/ as it is
pnpm lint             # oxlint with the shared @uxfront config (oxlint.config.ts)
pnpm format           # oxfmt with the shared @uxfront config (oxfmt.config.ts)
pnpm test             # Vitest: reference tests, contracts, MCP server, agent plugin
pnpm build            # nuxt generate → dist
pnpm build:mcp        # nuxt build mcp → mcp/.output
pnpm check-mcp        # after both builds: every tool, resource and prompt against dist
pnpm check-seo        # after pnpm build: the sitemap's pages, robots.txt, llms.txt and the noindex headers (site-checks.config.mjs)
pnpm lighthouse       # after pnpm build: fails below 95 in any category
```

Building needs Node 22.13 or later. Which checks to run depends on what you changed:

| You changed | Run |
| --- | --- |
| Anything | `pnpm check-types`, `pnpm lint` and `pnpm test` |
| A docs page or `app/reference/` | `pnpm check-reference` too |
| `mcp/`, or the headings and contracts it reads | `pnpm build`, `pnpm build:mcp`, then `pnpm check-mcp` |
| The homepage | `pnpm build`, then `pnpm lighthouse` |
| A page's frontmatter, or `nuxt.config.ts` | `pnpm build`, then `pnpm check-seo` |

A few things catch people out:

- `pnpm check-mcp` compares the server with `dist/`, so build both from the same commit first.
- A content change can pass `pnpm build` and still break the MCP server, since `nuxt build mcp` only warns. `pnpm test` fails on it.
- Type errors about missing `#imports` or `.nuxt/tsconfig.json` mean `nuxt prepare` didn't run. Run `pnpm install` again.

## Rules

- Name CSS variables as token paths, with a double dash between groups and single dashes inside a name: `--color--primary-contrast`, `--button--icon--size`. A part or a state always gets its own group, while CSS property names stay whole, as in `--button--font-size`. The [Design Tokens](./content/docs/2.foundations/1.design-tokens.md) page is the source of truth.
- Examples never use inline styles: they set variables from a class.
- The MCP server's logic lives in `mcp/lib/` as pure functions, so Vitest can test it. Tools are read-only and report bad input with `createError()`, and the server stays stateless.
- The homepage scores 100 in every Lighthouse category. Don't add render-blocking resources, and load heavy code with dynamic `import()`.
- Never edit an accessibility checklist, `5.accessibility.md` in a component's folder, by hand: `pnpm test server/lib/checklists.test.ts -u` writes them all from the components' Checklist tables.
- Never edit `plugins/schemas/` by hand: it's the Agent Plugins schemas, copied from agent-plugins.org.
- `plugins/open-components/LICENSE` is `content/LICENSE` under a header of its own, since clients copy the plugin's folder alone. `pnpm test` fails when they differ.

## Things that change together

Most of the site is generated from the docs, so a change in one place often needs a change in another. Where a check catches the drift, it's named here.

- **Reference implementations and their pages.** Every file in `app/reference/<component>/` is shown in a code block titled with its name, like ```` ```vue [Button.vue] ````, under the page's `## Reference implementation`. Change both, and `pnpm check-reference` confirms they match.
- **Prompts.** The prompts on the pages (the Button's `### Prompts` on its AX page, the Design Tokens' `### Prompts`), the MCP prompts in `mcp/lib/prompts.ts` and the plugin's skills ask for the same things. `prompts.test.ts` checks the first two, so change all three together.
- **Skills.** The plugin's skills name tools, pages, section headings, frameworks and rule IDs, and `pnpm test` checks that they all exist. Renaming a heading a skill reads, like "Developer Experience (DX)", fails it.
- **The plugin's version.** Clients cache the plugin by its `version`, so bump it in `plugins/open-components/plugin.json` and in `.claude-plugin/marketplace.json` whenever the plugin changes.
- **MCP tools and prompts.** A new tool is named in the instructions in `mcp/nuxt.config.ts`, in `TOOLS` in `scripts/check-mcp.mjs` and on the MCP Server page. A new prompt goes in `PROMPTS` and `filled` there, and gets a skill in the plugin.

What's about one area is in its own guide: the checklists, contracts and shipped components in [`content/AGENTS.md`](./content/AGENTS.md), and the replaced theme components in [`app/AGENTS.md`](./app/AGENTS.md).

Two changes collide on the files above, and on these, so keep them in one pull request or merge one before the other starts:

- One component: its folder in `content/docs/3.components/`, `app/reference/<component>/` and `app/components/content/<component>/`.
- The numbers that order the docs outside `content/docs/3.components/`.
- `public/schemas/contract.json`, `server/lib/contract.ts` and `mcp/lib/rules.ts`.
- Entries in `nuxt.config.ts`, the sources in `app/app.css` and `app/data/frameworks.ts`.
- `.github/CONTRIBUTING.md`, `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`.

Every new component also adds a line or two to the same shared files. These don't hold up a start, so two components can be built at once:

- The check on its row in the Roadmap, `content/docs/1.getting-started/2.roadmap.md`.
- Its card on the components hub, `content/docs/3.components/index.md`, in its category's section.
- Any proper nouns it needs, in the table under [Writing the docs](#writing-the-docs).
- Its entry in `content/changelog/`, with a time no other entry that day has.

Each pull request adds these lines last. The first one ready adds them and merges. The other merges `main` into its branch after that, then adds its own.

## Releases

A merge to `main` deploys production through Cloudflare Workers Builds: the static site, and the MCP server's Worker, `opencomponents-mcp`, when its watched paths changed ([Deploying to Cloudflare](./.github/CONTRIBUTING.md#deploying-to-cloudflare)). Clients install the agent plugin straight from `main`, so a merged plugin change is live once its version is bumped.

- Nothing goes to npm, and there are no changesets. A change readers should know about, like a new page or component or a changed rule, gets an entry in `content/changelog/` ([Changelog entries](#changelog-entries), and [The changelog](./.github/CONTRIBUTING.md#the-changelog) for its frontmatter).
- Only squash merges are allowed, and `Build` and `Type-check` are the required checks, so renaming those CI jobs breaks the merge. A skipped required check counts as passed, so gate a job with a job-level `if:` that starts with `!cancelled()`, never with `on.<event>.paths`, which leaves the check pending.
- CI also runs in the merge queue, on `merge_group`. Its `Merge gate` job fails unless `Changes` passed and every other job passed or was skipped, so add each new CI job to its `needs`.
- Only the maintainers merge and set the Cloudflare build variables, like `NUXT_PUBLIC_AMPLITUDE_API_KEY`, which never goes in a file or a log.

## Commits and pull requests

- Titles follow Conventional Commits, usually scoped to `docs`, and read as a sentence: `feat(docs): add the Input, with a tested reference implementation` or `fix(docs): keep the guidelines' text framework-agnostic`.
- The PR body follows [`.github/PULL_REQUEST_TEMPLATE.md`](./.github/PULL_REQUEST_TEMPLATE.md). Under "What changed", say in prose what changed and why, in the same voice as the docs. Tick what you ran, and say why next to anything you didn't, like "(No homepage changes.)".
- Scopes are `docs` (most changes), `changelog`, `home` and `deps`. Use none for a change across the site, the MCP server and the plugin.

## Where to look next

- [`content/AGENTS.md`](./content/AGENTS.md), before you change anything in `content/`: the Markdown conventions and what changes with a page.
- [`app/AGENTS.md`](./app/AGENTS.md), before you change a reference implementation, a live example or a theme component, with the probes.
- [`.github/CONTRIBUTING.md`](./.github/CONTRIBUTING.md), the section on the part you're changing, from deploying and the homepage to the MCP server, the plugin and analytics.
- [`.github/PULL_REQUEST_TEMPLATE.md`](./.github/PULL_REQUEST_TEMPLATE.md), when you open a pull request.
- [`README.md`](./README.md), for what the project offers its readers.
- The [Design Tokens](./content/docs/2.foundations/1.design-tokens.md) page, before you name a CSS variable or a token.
- The [Button](./content/docs/3.components/button/index.md) page, before you write or review a component page.
- `plugins/open-components/skills/`, for component and review work: the plugin's skills for the standard's users, `build-component` and `adopt-token-paths` for building to it, and `review-component` and `review-usage` for reviewing against it.

## Writing the docs

Every page here follows the UXFront [docs structure](https://github.com/uxfront-com/.github/blob/main/DOCS.md), the same as the Unframework, Styleframe and Inkline sites. It gives each page type its outline, so it says how a page opens, which sections it has and what they're called. This section adds only what's Open Components' own: which type each page is, the headings the code reads and how a component page is built.

The [Button](./content/docs/3.components/button/index.md) is the model for every component page. Its overview page and its four layer pages are in `3.components/button/`. Read the sections you're about to mirror before you write. The Button is long, about 35,000 tokens, so read it a section at a time.

### Page types

Each page's type comes from the first row whose path matches it. The structure check reads this table, and the docs structure gives each type's outline:

| Path | Page type | Note |
| --- | --- | --- |
| `content/docs/1.getting-started/1.introduction.md` | Introduction | |
| `content/docs/1.getting-started/*.md` | Reference | The Roadmap, the MCP server and the agent plugin |
| `content/docs/2.foundations/*.md` | Concept | |
| `content/docs/3.components/index.md` | Index | |
| `content/docs/3.components/*/5.accessibility.md` | generated | Written by `server/lib/checklists.ts` from the components' checklists |
| `content/docs/3.components/**` | product:Component | [Component pages](#component-pages) |
| `content/changelog/*.md` | Changelog entry | |
| `content/blog/**` | skip | Posts signed by their author |
| `README.md` | skip | Opens with a centered HTML logo and title, which the structure check can't read yet |
| `plugins/open-components/README.md` | README | |

A heading starts with a capital only on its first word and on a proper noun. These are Open Components' proper nouns, on top of the ones the docs structure lists:

| Proper noun |
| --- |
| Accordion |
| Alert |
| App Layout |
| Avatar |
| Avatar Group |
| Badge |
| Breadcrumb |
| Button |
| Calendar |
| Card |
| Carousel |
| Chat Message |
| Checkbox |
| Checkbox Group |
| Chip |
| Color Picker |
| Combobox |
| Command Palette |
| Confirm Dialog |
| Context Menu |
| Date Picker |
| Dialog |
| Drawer |
| Dropdown Menu |
| Empty State |
| Field |
| Field Group |
| File Upload |
| Form |
| Hamburger Menu |
| Input |
| Link |
| List |
| Navbar |
| Navigation Menu |
| Number Input |
| OTP Input |
| Page Hero |
| Pagination |
| Placeholder |
| Popover |
| Progress |
| Radio Group |
| Select |
| Sidebar |
| Skeleton |
| Slider |
| Spinner |
| Splitter |
| Stepper |
| Switch |
| Table |
| Tabs |
| Tag |
| Tag Group |
| Tags Input |
| Textarea |
| Time Picker |
| Toast |
| Toaster |
| Toggle Group |
| Toolbar |
| Tooltip |
| Tree View |
| Escape |
| Claude Code |
| Codex |
| GitHub Copilot |
| VS Code |
| Cursor |
| Kiro |
| Hermes Agent |
| OpenClaw |
| OpenHands |

The code reads these headings by their text, so they keep it, capitals included. The four layers' names are the titles of a component's layer pages, and headings on its whole page. Rename one only together with the file that reads it:

| Kept heading | Read by |
| --- | --- |
| UI Checklist | `server/lib/checklists.ts:32` and `server/lib/raw.ts:132` |
| UX Checklist | `server/lib/checklists.ts:32` and `server/lib/raw.ts:132` |
| DX Checklist | `server/lib/checklists.ts:32` and `server/lib/raw.ts:132` |
| AX Checklist | `server/lib/checklists.ts:32` and `server/lib/raw.ts:132` |
| Checklist | `server/lib/contract.ts:55` and `mcp/lib/standard.ts:228` |
| Described | `server/lib/contract.ts:12` |
| Prompts | `mcp/lib/prompts.test.ts:68` |
| Reference implementation | `mcp/lib/standard.ts:266` and `scripts/check-mcp.mjs:494` |
| FAQ | `server/lib/raw.ts:132` |
| Sources | `server/lib/raw.ts:169` and `mcp/lib/search.ts:130` |
| User Interface (UI) | `mcp/lib/pages.test.ts:108` and `scripts/check-mcp.mjs:494` |
| User Experience (UX) | `mcp/lib/pages.test.ts:109` and `scripts/check-mcp.mjs:494` |
| Developer Experience (DX) | `mcp/lib/pages.test.ts:110` and `plugins/open-components/skills/build-component/SKILL.md:27` |
| Agentic Experience (AX) | `mcp/lib/pages.test.ts:111` |

### Wording the standard

A few words carry a distinction the standard makes on purpose, so keep them the same on every page:

- Write "the Button" for our component and its page, and "a button" for buttons in general.
- Keep the standard apart from our implementation. Rules live in the checklist, and "must" stays there. The values we chose, like a 2px focus offset, are "what we recommend". The reference implementation "does its part of every rule", but never "meets every rule", since it can't meet usage rules alone.
- Keep the prose framework-agnostic. No `defineProps`, `v-if` or `$el`, and events "fire". Mention Vue only where the reference implementation's code is shown.
- Cite WCAG right after the claim, linking its Understanding page: `([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html))`, or `([WCAG 1.3.2](…), [2.4.3](…))` for more than one. Name the APG, the HTML Standard and other design systems in the text, and list everything you drew on under `## Sources`, with what you took from it.
- Use code formatting for rule IDs, like `button/keep-focus`, and for tokens, like `--button--icon--size`.

Some parts of a page are read by code, so a change to their wording is a change to the standard or to a check, never a voice edit:

- The checklist tables are the standard. The contract at `/raw/<path>.yaml` and each component's `5.accessibility.md` are built from them.
- Code blocks show `app/reference/<component>/` exactly, and `pnpm check-reference` compares them. The YAML under `### Described` is the contract, and the prompts under `### Prompts` are mirrored in `mcp/lib/prompts.ts` and the plugin's skills.
- Component lines, like `::framework-switcher`, `:::card{...}` and `:::accordion-item{label="..."}`, are read by the site and the MCP server. An accordion item's `label` is an FAQ question.
- The `**Part** — description` items in an Anatomy list keep their dash. It's the one em dash the docs allow.

### Examples

Show an example as a live example wrapping a `::framework-switcher`, with a slot per framework in the order of `app/data/frameworks.ts`: react, vue, svelte, angular, solid, astro and vanilla. Follow it with a table, if the options need one, then a paragraph on what to watch out for.

Write the same API in every framework, in each one's idiom. React and Solid take `leading` as a prop, Vue uses `<template #leading>`, Svelte a snippet and Astro a named slot. Angular puts the component on the native element (`<button appButton>`), and Vanilla writes out the markup from the DOM contract.

### Anatomy

A component page's Anatomy shows Inkline's `<Name>Anatomy` example, once Inkline ships the component. It's an `::inkline-example` with no slot, like `::inkline-example{example="switch/SwitchAnatomy" title="Switch anatomy" :height="154"}`, closed by `::` on the next line.

Under it comes the numbered `**Part** — description` list, as plain markdown, so agents read it. Its bold names and their order are the ones in the example's doc comment, which Inkline owns. A paragraph follows, on how the parts fit together and where our reference implementation's parts differ from Inkline's.

A component Inkline doesn't ship yet keeps its own diagram, `::<component>-anatomy`, in `app/components/content/<component>/`, with the list in its slot, until Inkline ships it.

### Component pages

A component page is a page type only Open Components has. Every one follows the Button's outline, with the same headings, so readers, agents and the plugin's skills find the same thing in the same place:

```md
---
title: Button
description: How to build a button that looks right, works for everyone, feels familiar to every developer and can be checked by your agents.
navigation:
  icon: i-lucide-mouse-pointer-click
  category: Actions
---

What it lets people do. Why it's often wrong. Think of <three concrete failures>.
This page walks you through building one the right way. We'll look at: <UI, UX, DX and AX, one line each>
<The reference implementation, the checklist and the Framework select>

::<component>-playground
::

## At a glance                  (an Aspect table: element, role, name, keyboard, states, …)
## User Interface (UI)          "Let's start with how a button looks…"
### Anatomy, <its options, like Variants or Sizes>, States, Tokens
## User Experience (UX)         "Now let's look at how a button behaves…"
### Accessible, Predictable, Every state, Adaptive
## Developer Experience (DX)    "Next, let's look at how developers use the Button…"
### Consistent, Type-safe, Composable, Controllable
## Agentic Experience (AX)      "Finally, let's look at how agents read, build and check a button…"
### Semantic, Described, Deterministic, Verifiable
## Checklist
### UI rules, UX rules, DX rules, AX rules
## Reference implementation
## FAQ                          (an ::accordion of :::accordion-item{label="…?"})
## Sources
```

Write checklist rows like this:

- The Rule is `<component>/<kebab-case>`, like `button/keep-focus`. Rule IDs are cited in reviews, commits, skills and agents' reports, so never rename one that has shipped.
- The Level is Must or Should, and the Scope is Component, Usage or Both.
- The Requirement says what's true once the rule is met, in the present tense, without "must" and without a period: "No state changes the button's size or position".
- The Basis is where the rule comes from, like `WCAG 1.4.3, 1.4.11 (AA)`, `HTML`, `WAI-ARIA`, `APG` or `Open Components`, with `beyond` for a rule that asks for more than its criterion, as in `Open Components, beyond WCAG 1.4.1 (A)`.
- The Check is one or more of `Unit test`, ``axe `button-name` ``, `Type check`, `Stylelint`, `Visual regression test`, `Keyboard`, `ARIA snapshot`, `Screen reader`, `Emulation`, `200% zoom`, `Contrast checker` and `Review`. Every rule with a `Unit test` check has a test in the reference implementation.

### Changelog entries

A changelog entry follows the Changelog entry outline in the docs structure, and [`content/changelog/input.md`](./content/changelog/input.md) is its model. Leave the details to the page the entry links to. [The changelog](./.github/CONTRIBUTING.md#the-changelog) has the frontmatter.
