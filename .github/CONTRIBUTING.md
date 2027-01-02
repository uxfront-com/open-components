# Contributing to Open Components

This repository holds the Open Components standard and the static Nuxt site that publishes it at https://opencomponents.dev: the homepage and the documentation at `/docs`, prerendered and deployed to Cloudflare Workers as static assets, and the MCP server at https://mcp.opencomponents.dev/mcp, a Worker of its own. It's part of the UXFront family, built on the same homepage kit as [uxfront.com](https://github.com/uxfront-com/uxfront/tree/main/apps/web), with the docs on [Docus](https://docus.dev).

Found a bug, or a gap in the guidelines? Search the [existing issues](https://github.com/uxfront-com/open-components/issues?q=is%3Aissue) first, then [open a new one](https://github.com/uxfront-com/open-components/issues/new/choose): a guideline proposal, or a site bug. To change the guidelines themselves, edit the markdown in `content/docs/` (see [The docs](#the-docs)) and open a pull request. Everyone taking part agrees to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

The site code is released under the [MIT License](../LICENSE), and the guidelines in `content/` and the agent plugin in `plugins/open-components/` under [CC BY 4.0](../content/LICENSE). By contributing, you agree to release your changes under the same licenses.

## Commands

```bash
pnpm dev              # dev server on http://localhost:3000
pnpm dev:mcp          # the MCP server, on http://localhost:3100/mcp outside Conductor (see "The MCP server")
pnpm build            # nuxt generate → dist
pnpm build:mcp        # nuxt build mcp → mcp/.output, the MCP server's Worker
pnpm preview          # serve the generated site
pnpm check-types      # type-check the .ts and .vue sources, the MCP server's included (see "The docs" for what it skips)
pnpm check-reference  # check the component pages show app/reference/ as it is
pnpm lint             # lint with oxlint and the shared @uxfront config (oxlint.config.ts), as CI does
pnpm format           # format with oxfmt and the shared @uxfront config (oxfmt.config.ts)
pnpm format:check     # check the formatting without changing files, as CI does
pnpm check-mcp        # after both builds: serve the MCP server with wrangler dev, and check every tool, resource and prompt against the built site
pnpm check-seo        # after pnpm build: check what search engines and AI crawlers get (see "Keeping 100s")
pnpm test             # run the reference implementations' tests (app/reference/<component>/*.test.ts), validate the contracts and test the MCP server and the agent plugin
pnpm lighthouse       # Lighthouse CI against dist, fails below 95 in any category (add new routes to `url` in `lighthouserc.mjs`)
```

Building needs Node 22.13 or later: Nuxt Content reads the docs with the built-in `node:sqlite`. `better-sqlite3`, its fallback, is installed but never built (`allowBuilds` in `pnpm-workspace.yaml`).

The commit that first formatted the code is listed in `.git-blame-ignore-revs`, so GitHub's blame view skips it. To make `git blame` skip it too, run this once in your clone:

```bash
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

## Deploying to Cloudflare

Workers Builds deploys `dist` as a static-assets-only Worker, configured in `wrangler.jsonc`:

- Build command: `pnpm run build`
- Deploy command: `npx wrangler deploy`
- Non-production branch deploy command: `npx wrangler preview`
- Build variable: `NUXT_PUBLIC_AMPLITUDE_API_KEY`, the Amplitude project's API key (see [Analytics](#analytics))

`pnpm build` first runs `scripts/fetch-history.mjs`, which fetches the repository's full history when the clone is shallow, since the sitemap dates each page by the last commit that changed it. Its line in the build log says which it found.

Keep `wrangler.jsonc`: without it, `wrangler deploy` auto-configures Nuxt for SSR and fails on the static build. Keep its `previews` block too, even though it's empty: `wrangler preview` refuses to run without it. Run `npx wrangler dev` after `pnpm build` to serve `dist` the way Cloudflare will.

The `cloudflare_pages_static` preset turns `routeRules` headers in `nuxt.config.ts` into a `_headers` file (immutable caching for `/_nuxt/**`, security headers for every route), which Workers static assets apply. The preset also writes a `/* /404.html 404` fallback to `_redirects`, which the Workers API rejects, so a `nitro:init` hook in `nuxt.config.ts` strips 404 rules, and `not_found_handling` in `wrangler.jsonc` serves `404.html` with a 404 instead. A second hook there appends the rules `routeRules` can't write, `CRAWL_HEADERS`, which match a host or a file extension (see [Keeping 100s](#keeping-100s-as-the-site-grows)).

The MCP server (see [The MCP server](#the-mcp-server)) is a second Worker, `opencomponents-mcp`, configured in `mcp/wrangler.jsonc`, which Workers Builds deploys as a project of its own from the same repository:

- Build command: `pnpm run build:mcp`
- Deploy command: `npx wrangler deploy -c mcp/wrangler.jsonc`
- Non-production branch deploy command: `npx wrangler preview -c mcp/wrangler.jsonc`
- Build watch paths: `mcp/*`, `content/*`, `app/reference/*`, `app/data/*`, `public/schemas/*`, `server/lib/*`, `package.json` and `pnpm-lock.yaml`, what the server is built from

Its `routes` give it mcp.opencomponents.dev as a custom domain, which `wrangler deploy` sets up. `compatibility_flags` turns on `nodejs_compat`, for the server's `AsyncLocalStorage` and `Buffer` (`cloudflare.nodeCompat` in `mcp/nuxt.config.ts`), and `cloudflare.deployConfig: false` there stops Nitro from writing a wrangler config of its own, as it otherwise would on Workers Builds, which sets `WORKERS_CI`. The server sets the site's security headers on its own responses: both `nuxt.config.ts` files read them from `server/lib/headers.ts`. Every request to it counts as a Worker request: on the Workers Free plan, 100,000 a day for the whole account, with 10 ms of CPU time each. Run `npx wrangler dev -c mcp/wrangler.jsonc` after `pnpm build:mcp` to serve it the way Cloudflare will; `pnpm check-mcp` does the same, then checks it.

## The homepage

The page (`app/pages/index.vue`) holds the copy and the order of the formations. Everything else comes from the UXFront homepage kit:

- [`@uxfront/layer-ui`](https://github.com/uxfront-com/uxfront/tree/main/packages/layer-ui), extended in `nuxt.config.ts`: auto-imports the components, self-hosts the fonts, adds `useUxHead()` and keeps the critical path clean.
- [`@uxfront/ui`](https://github.com/uxfront-com/uxfront/tree/main/packages/ui): the Vue components (`UxSite`, `UxHero`, `UxChapter`, `UxFinale`, the HUD, the header, the pinned labels) and the design tokens.
- [`@uxfront/scene`](https://github.com/uxfront-com/uxfront/tree/main/packages/scene): the WebGL particle scene and its formations.

The hero and the UX, DX and AX chapters show the `plates` formation, Open Components' three glass plates drawn with the UX, DX and AX line art. The hero shows the stack drawn apart, with a callout per plate, and each chapter closes in on one plate, lighting it. The Tools section (`UxSplit`) tells visitors about the MCP server and the accessibility checklists, and its `outline` formation gathers the particles around the example review beside the copy. The checklist it links to and the review's rules are in `app/data/tools.ts`, and `app/lib/home-tools.test.ts` checks them, and the link to the MCP server's page, against the docs. The finale closes on the `corridor`. It shows the UXFront mark and a link to the documentation (`UxFinale`'s `mark` and `actions` slots), and the header signs the wordmark "by UXFront" (`UxHeader`'s `byline` slot).

`hold(formation, local)`, from `@uxfront/scene`, and `app/lib/formations.ts` adapt the catalog formation for that:

- `hold(formation, local)` freezes a formation's progress. A section plays its formation through while it fills the screen, give or take a quarter screen. The hero starts at the top of the page, so it only gets the first quarter screen of scroll and the stack would rush apart the moment the page scrolls. It holds the stack drawn apart from the start instead.
- `spotlight(formation, plate)` lights one plate and dims the other two.
- `share(formation, source)` reads the artwork's uniforms from an earlier `plates` in the scene instead of declaring its own. WebGL2 only guarantees 256 vertex uniform vectors, and about four in ten Android devices stop there ([Web3D Survey](https://web3dsurvey.com/webgl2/parameters/MAX_VERTEX_UNIFORM_VECTORS)). One `plates` declares ~146, so without sharing, even two of them would send those devices to the static fallback.

Motion follows `prefers-reduced-motion` and the Motion toggle in the HUD. Below 1100px wide, or on screens squarer than 5:4, the formations move to the top and the copy scrolls over them (`STACKED_QUERY` in `@uxfront/scene`).

## The docs

The documentation is built with [Docus](https://docus.dev), through [`@uxfront/layer-docs`](https://github.com/uxfront-com/uxfront/tree/main/packages/layer-docs), the second layer in `nuxt.config.ts`. Pages are markdown files in `content/docs/`, served under `/docs`. Number the folders, and the pages outside `3.components/`, to order them in the sidebar, as in `1.getting-started/1.introduction.md`, which is served at `/docs/getting-started/introduction`. Component folders carry no number, as in `3.components/card/`, so the sidebar lists them by category, then by name: it sorts file names as text, which would put a `10.` before a `2.`, and two component branches open at once would reach for the same number. `/docs` itself redirects to the introduction with a 301 (`routeRules` in `nuxt.config.ts`), and the homepage links to the introduction directly. From those files, Docus builds the sidebar, search, table of contents, a markdown copy of each page at `/raw/<path>.md`, `llms.txt`, `llms-full.txt`, `sitemap.xml` and each page's Open Graph image.

Search results show a title up to about 60 characters and a description up to about 160, and fold pages that share a title into one result. Docus titles a page `<title> - Open Components`, from its `seo.title` or else its `title`, and describes it by its `seo.description` or else its `description`:

- A layer page's `title` is the heading it has on the whole page, like "User Experience (UX)", which every component's UX page shares. So each layer page also has a `seo.title` that names its component in at most 42 characters, like "Checkbox Group - Developer Experience (DX)". Its markdown copy starts with it, and `llms.txt` links the page by it.
- An Overview's `title` is only its component's name, like "Button", while people search for "accessible button". So each Overview has a `seo.title` of `Accessible <title> - Guidelines`, like "Accessible Button - Guidelines", in title case like the layer pages' titles. Its markdown copy and its `llms.txt` link keep the component's name (`rawTitle()` in `server/lib/raw.ts`), because the copy is the whole page, which the MCP server serves as the same bytes, headed by `title`, and `get-page` finds the page's sections by that name.
- Every description runs 70 to 160 characters. Where a page's `description`, which is also its lead, runs longer, give it a shorter `seo.description`. A changelog entry's page reads only `description`, so shorten that instead.
- `pnpm check-seo` fails on a title or description that's too long, too short or used twice.

Every component page is split into parts, like the Button's, which stays the model, so readers get a page per layer rather than one of 35,000 tokens. The Button's folder, `3.components/button/`, keeps its name without a number, and holds the Overview in `index.md` and a page per layer, `1.ui.md` to `4.ax.md`, numbered to set their order in the sidebar. Its `.navigation.yml` gives the sidebar group the component's name and icon, and the Overview's `navigation.title` is "Overview". Its `navigation.category` is the component's category, one of the seven in `app/data/categories.ts`. The Overview keeps the intro, At a glance (how the examples work, the playground and the table), the Checklist's intro, the reference implementation and the sources. Its intro links each layer's page from a `::card-group` of `::card`s, which `ui.prose.card` in `app/app.config.ts` styles. A part's `title` is the heading it has on the whole page, like "User Experience (UX)", its `navigation.title` is the layer's name, "User Experience", short enough for one line in the sidebar, and its `before` names the Overview's section it goes before, like `Checklist`. Its headings sit a level higher than on the whole page, since its title is the page's heading. After its sections come its rules table, under `## UX Checklist`, then its questions, if it has any, under `## FAQ`.

Agents still read a split page as one page, named after its folder, since a part's name isn't unique across `content/docs/` (every component would have a `ux`). `joinPage()` in `server/lib/raw.ts` joins the parts back where they came from, gathering each part's rules table under the Overview's `## Checklist`, as `### UX rules` like on every component page, and its questions into one `## FAQ` before `## Sources`, so the whole page keeps the Button's outline. It runs through `readPage()` for `/raw/<path>.md` and the contract, and through `readPages()` for the contracts `nuxt.config.ts` lists and the MCP server. Each part's own `/raw/<path>.md` serves the part alone, and the MCP server reads each card as a link to its part. Links from before the split, like one to the Button's `#loading`, land on the Overview, so `app/middleware/split-pages.global.ts` sends them on to the part with the section. Its map comes from the parts' headings when the site builds (`appConfig` in `nuxt.config.ts`), so a new heading needs nothing more, and `server/lib/raw.test.ts` checks it. A heading on more than one part, like the FAQ, goes to the part with the longest section under it, and a rules table's anchor on the whole page, like `#ux-rules`, to its heading on the part, `#ux-checklist`. In content, link to a part's section directly, as in `/docs/components/button/ux#loading`.

Each component also has an accessibility checklist, like `/docs/components/button/accessibility`, for people who search for one, like "accessible combobox checklist". `server/lib/checklists.ts` builds each one into its component's folder, as `5.accessibility.md`, from the component's Checklist tables, so never edit them by hand:

- A checklist holds every rule whose Basis names WCAG, WAI-ARIA or the APG, on all four layers. A rule whose Basis is only `HTML` or `Open Components` stays on its component's pages, since the Basis can't tell the ones about accessibility from the rest, like `HTML` for passing attributes through.
- Each row names the WCAG 2.2 criteria its Basis cites, with their short names and levels from `server/lib/wcag.ts`, and links to its rules table on the layer's page, since rows have no anchors of their own. `wcag.ts` holds only each criterion's number, short name, level and Understanding page, since WCAG's text isn't ours to copy, and a Basis that cites a criterion it doesn't have, or the wrong level, fails `pnpm test`.
- A checklist's `title` is `Accessible <component> Checklist (WCAG)`, at most 42 characters, less "(WCAG)" for a name too long to fit it, like the Command Palette's, and it has no `seo.title`, since its markdown copy is headed by `seo.title` and the MCP server's by `title`, and `pnpm check-mcp` needs them to be the same.
- Its number lists it after the layers in the sidebar, where its `navigation.title` is "Accessibility Checklist". It isn't a part of the split page, though it's beside the parts: its rules are already on the layer pages, so joining it in would say them twice. `isPart()` in `server/lib/raw.ts` leaves it out by its file name, and so does `docsParts()` in `scripts/check-mcp.mjs`.
- The MCP server names it after its component, like `button-checklist` (`pageName()` in `server/lib/raw.ts`), since every checklist has the same file name.
- The checklists used to be at addresses like `/docs/accessibility/button-checklist`. `public/_redirects` sends those, and their markdown copies, to the new ones with a 301, and the build adds the redirects from `routeRules` to the same file. `pnpm dev` doesn't read it. `get-page` accepts the old addresses too.
- `server/lib/checklists.test.ts` fails when a page isn't what the tables build, or a page is missing or left over, so run `pnpm test server/lib/checklists.test.ts -u` to write them again after a rule changes.

The sidebar and the header's menu show a split page as a group whose label opens and closes it without navigating, so readers go to a page from the group. The group lists the Overview first, under the `navigation.title` of `index.md`, "Overview", then its layers, then its accessibility checklist. The group opens on any of its pages and closes once you leave them. Docus renders both with Nuxt UI's `UContentNavigation`, which keeps every group open, so `app/components/docs/DocsAsideLeftBody.vue` replaces Docus's sidebar, and `app/components/app/AppHeaderBody.vue` the menu's navigation, with `DocsNavigation.vue` and `DocsNavigationList.vue`, which keep Nuxt UI's theme for it. Keep them in step with Docus's and Nuxt UI's.

The top-level sections stay open, the Components section included, though it has a page of its own: the components hub, `3.components/index.md`, served at `/docs/components`. The sidebar lists it first, as "Overview", then the components by category, and by name in each (`sortNavigation()` in `app/lib/navigation.ts`).

A component's category is declared once, as `navigation.category` in its Overview's frontmatter, and `app/data/categories.ts` holds the seven names and their order. It sits under `navigation` because Nuxt Content copies what's there into the navigation's entries, so the sidebar needs no query of its own. A category is only a heading: it has no page, no folder and no URL, so a component keeps its address when its category changes. The MCP server reads the same line for `list-components`, and `pnpm test` fails on a component whose category is missing or isn't in the list (`mcp/lib/standard.test.ts`). The Roadmap's groups are its own, since they say what gets written next.

The hub has a section per category, in the same order, and shows each component as a card, by name in its section, with a drawing of it, its name linking its Overview, a sentence on what it's for and a footer linking its UI, UX, DX and AX pages. The cards are `::components-hub` and `:::components-hub-card{preview="<component>"}` blocks, from `app/components/content/components-hub/`, where `ComponentsHubPreview.vue` draws the previews. Every link stays in the card's markdown, written by hand, since agents read the page's markdown and get a component's content but not its props.

So a new component needs a category, a card in that category's section and a preview, and `pnpm test` fails until it has all three (`mcp/lib/standard.test.ts`, `server/lib/components-hub.test.ts` and `ComponentsHubCard.test.ts`). To move a component to another category, change its Overview and move its card. No other `.md` file may sit directly in `3.components/`, since it would become a part of the hub, as the files beside a split page's `index.md` do.

How it shares the app with the homepage:

- `app/app.vue` replaces Docus's own, so it renders the Docus shell (header, sidebar, search), loaded lazily from `docus/app/app.vue`, on `/docs`, `/changelog` and below, and the bare page everywhere else. `app/error.vue` still renders `UxErrorPage`, docs included.
- The docs header links to the blog, the changelog and the docs, in that order (`docsTheme.headerLinks` in `app/app.config.ts`): `@uxfront/layer-docs` puts them beside its buttons from 768px up, and at the top of its menu on smaller screens (`app/components/app/AppHeaderBody.vue`, which replaces the layer's, so keep it in step with the layer's).
- Docus adds Tailwind CSS and Nuxt UI to the entry stylesheet. On the homepage, `@uxfront/layer-ui` loads that stylesheet after first paint, and the `.ux-site` styles take precedence over it. Keep `app/app.css`, which Docus imports into the same stylesheet, off `.ux-site` too.
- `@uxfront/layer-ui` turns off Nuxt's prefetch hints. Otherwise every page, the homepage included, would prefetch the docs' lazy chunks, which delays the homepage's fonts and stylesheet, and with them its LCP.
- `app/app.config.ts` sets the theme colors and the GitHub, "Edit this page" and "Report an issue" links. `app/app.css` darkens Nuxt UI's light-mode primary to pass WCAG AA contrast. Nuxt UI's callouts (`::tip`, `::note`, …) still draw their text in fixed shades that fail it in light mode, so avoid them until they're themed.
- Docus reads the site URL from `NUXT_SITE_URL`, which `nuxt.config.ts` defaults to the production origin, and generates `robots.txt` (with `@nuxtjs/robots`). Don't add a `public/robots.txt`: the module renames it to `_robots.txt` and merges it in.
- The site is static, so Docus's MCP server is off (`mcp.enabled` in `nuxt.config.ts`), and so is its AI assistant, which only starts with an `AI_GATEWAY_API_KEY`. Our MCP server is a Nuxt app of its own, in `mcp/` (see [The MCP server](#the-mcp-server)). `app/components/docs/DocsPageHeaderLinks.vue` replaces Docus's page menu so its "Copy MCP Server URL" and "Add MCP Server" point at it (`mcpUrl` in `nuxt.config.ts`), rather than at `/mcp` on the site: keep it in step with Docus's.
- In content, link to the generated files (`/llms.txt`, `/raw/…`) with `{external}`, as the introduction does. Otherwise the router handles the click and shows the 404 page.
- `server/middleware/raw-markdown.ts` serves `/raw/<path>.md` from the page's source file. Nuxt Content's own route rebuilds it from the parsed page and writes tables as unescaped HTML, which agents, and Docus's "Copy page", then read.
- `server/middleware/raw-contract.ts` serves `/raw/<path>.yaml`, the page's contract: the YAML block under its `### Described` heading, with every row of its `## Checklist` tables in place of the `rules:` link (`server/lib/contract.ts`). The tables are read by their header row, so keep the column names (Rule, Level, Scope, Requirement, Basis and Check), and name a table's heading after its layer, as in `### UX rules`. Basis says where a rule comes from, as in `WCAG 1.4.3, 1.4.11 (AA)`, `HTML`, `APG` or `Open Components`, with `beyond` for a rule that asks for more than the criteria it names; `pnpm test` fails on a rule without one. `nuxt.config.ts` lists the contracts to prerender, and in `llms.txt`. Its `prerender:generate` hook keeps them in the build, since Docus's agent discovery skips every `/raw/` route that isn't markdown.
- `public/schemas/contract.json` is the JSON Schema every contract follows, published at `/schemas/contract.json` and named on each contract's first line for editors that use the YAML language server. `pnpm test` validates every contract against it (`server/lib/contract.test.ts`, also in CI), so when a Described block gains a field, or a checklist a new level or column, add it to the schema in the same change.
- Live examples are Vue components in `app/components/content/<component>/` (like `button/examples/ButtonLinkExample.vue`), which `app/app.css` adds to Tailwind's sources. They render the reference implementations in `app/reference/`, which the component pages also show as code: when you change one, update the other, and `pnpm check-reference` (run in CI) confirms they match. That includes each component's tests, like `app/reference/button/Button.test.ts`, which `pnpm test` runs on [Vitest](https://vitest.dev) (also in CI). A page that shows Inkline's version of an example embeds it from Inkline's deployed preview for the framework it shows, like `https://vue.preview.inkline.io`, with `::inkline-example` (`app/components/content/InklineExample.vue`), so that example shows no reference code. The Button's link example still renders the reference implementation.
- Name the CSS variables in the reference implementations as token paths, with a double dash between groups and single dashes inside a name, like `--color--primary-contrast` or `--button--icon--size`. The [Design Tokens](../content/docs/2.foundations/1.design-tokens.md) page describes the convention, and has a Stylelint rule that checks it.

Docus ships its sources uncompiled, and they don't type-check against this app's dependencies. `pnpm check-types` runs `tsrs --fast` on the MCP server and the agent plugin, which have no `.vue` files, then `vue-tsc` on the site, and fails on any error outside them. `tsrs` is the [Rust port](https://github.com/oxc-project/tsrs) of TypeScript 7, while `vue-tsc` stays on TypeScript 6, since it needs TypeScript 6's JS API. The comment in `pnpm-workspace.yaml` says which packages stay on 6, and when to move them.

### Examples per framework

Write an example once per framework in a `::framework-switcher`, one slot per framework:

````md
::framework-switcher
#react
```tsx [Button.tsx]
…
```

#vue
```vue [Button.vue]
…
```
::
````

It shows the code for the framework picked in the Framework select above the sidebar, which is kept across visits. The frameworks, their order and their slot names (the `value`s) are in `app/data/frameworks.ts`, which `docsTheme.frameworks` in `app/app.config.ts` reads, as in [styleframe's docs](https://www.styleframe.dev/docs/theme/components/button). The MCP server reads them too, and `pnpm test` fails on a slot that isn't one of them. A page doesn't have to cover them all: a missing framework shows the first one the page has, with a note saying so.

The switcher and the select come from `@uxfront/layer-docs`, which also bundles the framework icons named in `app/data/frameworks.ts`, and on phones puts the select in the header's menu. Docus only highlights a few languages, and the layer adds the ones the examples need (`tsx`, `svelte`, `angular-html`, `angular-ts` and `astro`). Add any other to `content.build.markdown.highlight.langs` in `nuxt.config.ts`.

A live example takes the switcher as its code. Nest the switcher with as many colons as the example: remark-mdc only gives `#react` and the other slots to a nested component written that way, and with `:::framework-switcher` they'd go to the example instead.

````md
::inkline-example{example="card/CardContent" title="A card with a heading and a body"}
::framework-switcher
#react
```tsx
<Card heading="Difference Engine">…</Card>
```

#vue
```vue
<Card heading="Difference Engine">…</Card>
```
::
::
````

The code is written for a component with the same API in every framework, in each one's idiom. React and Solid take `leading` and `trailing` as props, Svelte as snippets and Astro as named slots. Angular puts the component on the native element (`<button appButton>`), so it can stay the root, and projects icons by attribute (`<lucide-icon leading … />`). Vanilla writes out the markup from the component's DOM contract, with a script for the behavior.

## The changelog

`/changelog` lists what's new in the standard, newest first, with each entry in full, and every entry also has a page of its own at `/changelog/<file name>`. Entries are markdown files in `content/changelog/`, in the `changelog` collection (`content.config.ts`):

```md
---
title: The Button
description: Our first component page, on building a button that looks right, …
date: 2026-10-01
category: Components
link:
  label: Read the Button page
  to: /docs/components/button
---

Buttons are the most common interactive component in any interface, and also the one we most often get wrong. …

## New

- It covers how a button looks, how it behaves for every person and every input, …
```

- Keep it high level: a couple of sentences on what's new and why it matters, then a few short points, leaving the details to the page it links to. Write it the way the docs pages are written, talking to the reader in full sentences rather than lists of features.
- `date` is the day it was published, and orders the entries. When two entries share a day, give the later one a time too, in UTC, as in `2026-10-04T12:00:00Z`, so it comes first. The page still shows the day. `category` is the badge beside it, usually the docs section, and `link` the page to read more on.
- Group the notes under `## New`, `## Improved` and `## Fixed`, leaving out any you don't need. On `/changelog`, where each entry's title is an `<h2>`, they move down a level, and only get anchor links on the entry's own page, since every entry has a New section.
- Name the file after what it adds, as in `design-tokens.md`, since it's the entry's URL. The crawler finds the entries' pages from `/changelog`, and `sitemap.xml` lists them all.
- `app/pages/changelog/` holds the two pages, which draw the entries with `ChangelogPage` and `ChangelogEntry` from [`@uxfront/layer-docs`](https://github.com/uxfront-com/uxfront/tree/main/packages/layer-docs#changelog-pages). A component of ours with either name would replace the layer's, so change their design there. `app/lib/changelog.ts` turns an entry's `link` into the links they show.

## The blog

`/blog` lists our posts, newest first, each with its date, title, standfirst, author and reading time, and every post has a page of its own at `/blog/<file name>`. Posts are where we write about building components beyond what the standard says, like how to name design tokens. They aren't part of the standard: the MCP server doesn't read them, and they have no rules or contract. Posts are markdown files in `content/blog/`, in the `blog` collection (`content.config.ts`):

```md
---
title: How to name design tokens
description: "How to name design tokens so people, tools and agents read them the same way: token paths, step by step, with worked examples."
date: 2026-11-18
author:
  name: Alex Grozav
counterExamples:
  - --color--primary--contrast
---
```

- `description` is the post's standfirst, under its headline, as well as its meta description, so it runs 70 to 160 characters like every page's. `date` orders the posts the way the changelog's dates order its entries, with a UTC time on the later of two posts on one day. `author` takes a `name`, and a `url` to link it to.
- The post's page writes its own head tags and a `BlogPosting` in place of Docus's `useSeo()`, which would add an `Article` beside it. The byline's reading time counts the words of the parsed post, code included, at 230 a minute (`app/lib/reading-time.ts`).
- Every post has a markdown copy at `/raw/blog/<file name>.md`, served from its source file, like the docs pages' (`server/middleware/raw-markdown.ts`), so its tables stay markdown tables. `nuxt.config.ts` lists the copies to prerender from `content/blog/`, since the crawler doesn't follow links to `.md` files, and points each one at its page with a canonical `Link` header. `llms.txt` lists every post.
- Posts write token names, like the docs do, so a content gate (`server/lib/blog.test.ts`, part of `pnpm test`) checks every name in a post's code against the pattern on the Design Tokens page, read from its `### Described` block. A post can show a name as wrong on purpose: list it in `counterExamples`, and the gate checks that the post shows it. The gate only checks the syntax. A name like `--button--font--size` matches the pattern but breaks `tokens/groups`, so whoever reviews the post checks that each counter-example is really wrong, and that each right name keeps the page's other rules.
- `app/pages/blog/` holds the two pages, and `app/components/blog/` the byline and date they share. Their Tailwind classes are listed in `app/app.css`'s sources.

## The MCP server

`mcp/` is the [MCP server](../content/docs/1.getting-started/3.mcp-server.md) at https://mcp.opencomponents.dev/mcp, built on the [Nuxt MCP Toolkit](https://mcp-toolkit.nuxt.dev). It's a Nuxt app of its own, which `pnpm build:mcp` (`nuxt build mcp`) builds for Cloudflare Workers (the `cloudflare_module` preset) into `mcp/.output`, and which deploys as a Worker of its own (see [Deploying to Cloudflare](#deploying-to-cloudflare)), rather than part of the site: the toolkit does nothing under `nuxt generate`, and a Worker has no file system or Nuxt Content database to read the docs from. So keep `mcp.enabled` false in the root `nuxt.config.ts`. `mcp/nuxt.config.ts` holds the server's name (`open-components`, which clients install it under), its description and the instructions clients add to the agent's system prompt. It also leaves out Vue (`builder` and `experimental.noVueServer`), so the Worker only holds Nitro, the toolkit, the MCP SDK and the standard. A browser that opens `/mcp`, or mcp.opencomponents.dev itself, is redirected to the MCP Server page (`browserRedirect` and `routeRules`), and the toolkit also serves `/mcp/deeplink` (Cursor's install link, or VS Code's with `?ide=vscode`). It serves `/mcp/badge.svg` too, writing its query into the SVG unescaped, so a crafted link would run script on the server's domain: `mcp/server/middleware/badge.ts` turns it away. Any origin can call the server (`security.allowedOrigins`), and `mcp/server/mcp/index.ts` adds the CORS headers browsers need: it's public and read-only and takes no credentials, so the toolkit's check, which stops websites calling a server on your own machine, would only turn away web-based clients. `llms.txt` points agents at the server too (`llms.sections` in `nuxt.config.ts`).

- **The data.** `buildStandard()` in `mcp/lib/standard.ts` reads the standard from the repository when the server is built: every page in `content/docs/` with its contract and checklist (a split page's parts joined back in, see [The docs](#the-docs)), the Roadmap, the reference implementations in `app/reference/` and `public/schemas/contract.json`. `mcp/modules/standard.ts` writes it to `mcp/.nuxt/standard/standard.json`, which Nitro bundles as a server asset, and `useStandard()` (`mcp/server/utils/standard.ts`) reads it once per Worker. It's a server asset rather than a virtual module because Nitro rewrites the code it inlines, so a page's `import.meta.env.DEV` or `typeof window` would change, or break the build, while server assets are bundled as they are. Only the names the tools' input schemas list, like the components', are in a virtual module, `#standard/names`. `pnpm dev:mcp` restarts when `content/docs/`, `app/reference/` or `public/schemas/` change. It runs on the port in `mcp/port.mjs`, which the page menu links to in development (`mcpUrl` in `nuxt.config.ts`): `MCP_DEV_PORT`, or the one after Conductor's port for the workspace, so workspaces side by side don't share one, or 3100. Conductor's run scripts start it as `mcp`.
- **What it returns.** `get-contract` and the resources return the same bytes as `/raw/<path>.yaml` and `/raw/<path>.md`, built by `server/lib/raw.ts`, which the `/raw` middlewares use too. `get-page` reads the agent markdown that `mcp/lib/agent-markdown.ts` makes of a page instead: MDC components keep their content, links become absolute, and framework switchers are marked so `get-page` can keep one framework's examples. The rest of the logic is in `mcp/lib/` too, as pure functions without Nitro's auto-imports, so Vitest can test it.
- **The content it relies on.** On top of the conventions in [The docs](#the-docs):
  - Every page's frontmatter has a `title` and a `description`, and its file name, without its number, is unique across `content/docs/`, since the tools name pages by it. A split page is one page here, named after its folder, and a part's path, like `/docs/components/button/ux`, finds it (`findPage` in `mcp/lib/pages.ts`).
  - Every component's Overview has a `navigation.category`, one of the seven in `app/data/categories.ts`.
  - A contract is the YAML block under a page's `### Described` heading, and its rules are the rows of the `## Checklist` tables: each table under a `### <Layer> rules` heading, as in `### UX rules`, or a single table right under `## Checklist`, as on Design Tokens. Every rule ID is unique, and every Check is one that `mcp/lib/rules.ts` knows, like `Unit test`, ``axe `button-name` `` or `Review`.
  - Headings are text and inline code, with no links, HTML, emphasis, components or `{#id}`, since MDC builds a heading's anchor from its text without them.
  - Examples per framework are in `::framework-switcher` slots named after `app/data/frameworks.ts`, with no headings inside a switcher: put them above it.
  - Besides block components, `:roadmap-check` and `{external}` on links, the MCP server doesn't know MDC syntax, so pages use no other inline components, like `:badge[New]`, or link attributes.
  - The Roadmap's `## Components` tables have a `:roadmap-check` row for every component, which becomes `:roadmap-check{shipped}` once its page, with a contract, has shipped.
  - A reference implementation is in `app/reference/<component>/`, named after its page, which has a `## Reference implementation` section.
  - The prompts in `mcp/lib/prompts.ts` say what the pages' Prompts sections say (the Button's `### Prompts` on its AX page, and the Design Tokens' `### Prompts`), and `prompts.test.ts` checks that they do, so change them together.

  Content that breaks them doesn't fail the build, so the server keeps up with the site: `nuxt build mcp` warns about it, and `pnpm test` fails on it (`standard.test.ts`, also in CI).
- **Adding a tool.** Add a file to `mcp/server/mcp/tools/`: the toolkit names the tool after the file, in kebab-case, as in `get-contract.ts`. Mark it read-only (`annotations: READ_ONLY`), describe when to use it and when not to, give it `inputExamples`, and read the standard with `useStandard()`. Then name it in the instructions in `mcp/nuxt.config.ts`, in `TOOLS` in `scripts/check-mcp.mjs` and on the MCP Server page: `pnpm check-mcp` calls it with each of its `inputExamples`. Prompts and resources work the same way, in `mcp/server/mcp/prompts/` and `mcp/server/mcp/resources/`. Name a new prompt in `PROMPTS` in `scripts/check-mcp.mjs` too, and give it arguments in `filled` there, then add a skill that asks for the same to the agent plugin (see [The agent plugin](#the-agent-plugin)). A resource's URI is the URL of a file the site publishes, which `pnpm check-mcp` compares it with, in `dist/`. Tools report bad input with `createError()`, which the toolkit turns into an error result the agent can read, while prompts and resources throw the SDK's `McpError` with `ErrorCode.InvalidParams`, which clients read as bad input rather than a server error.
- **The transport.** Under a Cloudflare preset, the toolkit hands MCP requests to the `agents` package, which pins its own copy of the MCP SDK, answers in server-sent events and more than doubles the Worker's size. `mcp/modules/web-transport.ts` swaps in the toolkit's other transport, the SDK's `WebStandardStreamableHTTPServerTransport`: stateless, with JSON responses, and built on fetch's `Request` and `Response`, which Workers have. It replaces a module inside the toolkit, so if an upgrade moves it, the build fails ("Cannot resolve agents/mcp") rather than the Worker. Keep the server stateless too: a Worker's isolates share no memory, so a session could end up on one that doesn't know it.
- **Checking it.** `pnpm check-mcp` (`scripts/check-mcp.mjs`, run in CI's build job) serves the Worker with `wrangler dev` after `pnpm build` and `pnpm build:mcp`, and calls every tool, resource and prompt with the MCP SDK's client. It checks that contracts and pages come back as the same bytes as `/raw/<path>.yaml` and `/raw/<path>.md` in `dist`, that every anchor the server points agents at is on its page, that browsers land on the MCP Server page, that the badge is turned away, that responses carry the site's security headers, that other origins can call it, and that no tool's result is longer than the 40,000 characters some clients pass on whole, like Gemini CLI (get-page returns an outline instead, `REPLY_LIMIT` in `mcp/lib/pages.ts`). `--url` checks a server that's already running, like a preview's, against your local builds, so build the same commit first.

## The agent plugin

`plugins/open-components/` is the [agent plugin](../content/docs/1.getting-started/4.agent-plugin.md), which clients install straight from this repository. It follows the [Agent Plugins specification](https://agent-plugins.org/specification) 1.0.0: `plugin.json` is its manifest, `mcp.json` connects the MCP server, and each folder in `skills/` is an [Agent Skill](https://agentskills.io/specification). Clients copy the whole folder, so keep only what the plugin needs in it, and no symlinks, which they reject. That's why its `LICENSE` is a copy of the CC BY 4.0 text in `content/LICENSE`, under a header of its own.

- **The marketplace.** `.claude-plugin/marketplace.json`, at the root of the repository, lists the plugin, so `uxfront-com/open-components` works as a marketplace in Claude Code, Codex, GitHub Copilot, VS Code, OpenClaw and the Cursor CLI. Claude Code reads neither `plugin.json` nor `mcp.json`: it takes the plugin's manifest from the marketplace's entry, and its MCP server from the file the entry's `mcpServers` names. So the entry repeats the manifest's `name`, `description` and `version`. Don't add a manifest of a client's own to the plugin, like `.claude-plugin/plugin.json`: the Cursor CLI and OpenClaw would read it instead of `plugin.json`, OpenClaw would then ignore `mcp.json`, and Claude Code the entry's `mcpServers`.
- **The version.** Clients cache a plugin by its `version`, so bump it in `plugin.json` and in the marketplace's entry whenever the plugin changes, or nobody gets the change.
- **The skills.** Each one asks for what one of the MCP server's prompts asks for, under the same name, then walks through the tools the prompt points at. Not every client connects the server, so each skill also says where to read the same on the site, at `/raw`. When you add a prompt, add its skill too. Docus's agent discovery publishes the skills at `/.well-known/skills/` as well (`agentDiscovery.skills` in `nuxt.config.ts`), for `npx skills add https://opencomponents.dev`.
- **Checking it.** `pnpm test` checks the plugin (`plugins/open-components.test.ts`, also in CI): `plugin.json` and `mcp.json` against the Agent Plugins schemas in `plugins/schemas/`, copied from agent-plugins.org since clients don't fetch them either, each skill against the Agent Skills specification, the marketplace's entry against the manifest, and the plugin's `LICENSE` against `content/LICENSE`. It also checks that the skills only call tools the server has, and only name pages, sections, frameworks, rule IDs and URLs that exist, so renaming a section a skill reads, like the Button's "Developer Experience (DX)", fails it.

## Analytics

Amplitude Analytics and Session Replay come from `modules/amplitude.ts`, a local Nuxt module, and are built in when `NUXT_PUBLIC_AMPLITUDE_API_KEY` is set (`.env.example` lists it for local builds; use a separate project's key there). Without it, as in CI, none of it is built in, Partytown included.

- The Browser SDK runs in a web worker with [Partytown](https://partytown.qwik.dev), loaded from Amplitude's CDN at a pinned version (`SDK_URL`). It tracks sessions, marketing attribution and page views, client-side navigations included and the homepage's chapter links (hash changes) not.
- The SDK's two scripts are rendered on the server only. Partytown retypes the scripts it has run, so the client's head would no longer find them, add them again, and Partytown would run the SDK twice.
- Element interactions (autocaptured clicks) stay off: from the worker, the SDK can't read the clicked element. Web vitals and network tracking would watch the worker instead of the page, so leave them off in the project's remote autocapture settings too.
- The rest of the site tracks events with `window.amplitude?.track()`, which Partytown forwards to the worker. `app/plugins/framework-selected.client.ts` tracks "Framework Selected" when a reader picks a framework in the Framework select. Only track what keeps the reader on the page: an event tracked as it unloads, like a click on a link to another page, doesn't reach the worker in time.
- Session Replay records the DOM, which a worker can't, so it runs on the main thread with the standalone SDK, once the page is idle (`modules/amplitude/runtime/session-replay.ts`). The worker hands it the device and session IDs the Browser SDK tracks under, and the new ones when a session ends, and Amplitude links each replay to its session's events by them. `amplitude.sessionReplaySampleRate` in `nuxt.config.ts` sets the share of sessions it records until the project's Session Replay settings set one.
- `pnpm-workspace.yaml` overrides the Partytown version `@nuxtjs/partytown` asks for with 1.0.5. Older versions read deprecated members as they mirror the page for the worker, like every element's `attributionSrc`, `HTMLFencedFrameElement` and `window.fence`. Chrome logs a deprecation for each, which drops Best Practices to 81 on every page. Drop the override once `@nuxtjs/partytown` depends on 1.0.5 or later.
- CI and the nightly Lighthouse workflow (`.github/workflows/lighthouse.yml`) build without the key, so the nightly audit never loads Partytown. To check a Partytown change, build with a placeholder key set in that shell only, never the project's, serve `dist` with `npx wrangler dev`, and run Lighthouse's `deprecations` audit on a page, like `pnpm dlx lighthouse@12 http://localhost:8787/ --only-audits=deprecations`. The rest of Best Practices fails with a placeholder key, since Amplitude rejects it.

With Amplitude built in, the homepage keeps its Lighthouse scores in Performance (no added Total Blocking Time), Accessibility and SEO, and in Best Practices as long as the key is valid: Amplitude's errors for a wrong key fail it.

## Keeping 100s as the site grows

- The first paint depends on the prerendered HTML alone: the `@uxfront/ui` components inline every style they use, and `@uxfront/layer-ui` loads the web fonts, the entry stylesheet and the app bundle only after the browser reports the first contentful paint. Don't add render-blocking resources, and load heavy code with dynamic `import()` (the WebGL engine is only imported once the page is idle).
- Images: use `@nuxt/image` (explicit width/height, AVIF/WebP, lazy loading below the fold).
- Third-party scripts: avoid them, run them in Partytown's worker like Amplitude (see [Analytics](#analytics)), or load via `@nuxt/scripts` with `trigger: 'onNuxtReady'`.
- Every page needs a title, a meta description, a canonical link and a single `<h1>` (see `app/pages/index.vue`).
- `pnpm check-seo` reads `dist/` after `pnpm build` the way crawlers get it, and runs in CI's Build job. It's the `@uxfront/site-checks` check, with the settings and rules in `site-checks.config.mjs`. It checks every page in the sitemap, and that every page in `dist/` is in it unless it's `noindex` or a redirect: each page's title, description, `<h1>`, canonical link, `lang`, Open Graph and Twitter tags, JSON-LD and share image, and its `<lastmod>`. Then each blog post's `BlogPosting`, `robots.txt`, `llms.txt`, the markdown copies of the docs pages and the posts, and `_headers`. Run it after changing a page's frontmatter, adding a page or changing `nuxt.config.ts`.
- Only opencomponents.dev is indexed. `CRAWL_HEADERS` in `nuxt.config.ts` sends `X-Robots-Tag: noindex` on every subdomain one label deep (`https://:preview.opencomponents.dev/*`). That covers www.opencomponents.dev and the branch previews that Workers Builds serves at `<branch>.opencomponents.dev`, which Cloudflare doesn't mark `noindex` itself. It does the same on the Worker's own `workers.dev` hosts, previews included, and on the files for agents: `/llms.txt`, `/llms-full.txt` and `/raw/**.yaml`, with `/schemas/**` getting it from `routeRules`. Each markdown copy, `/raw/docs/**.md`, points search engines at its page with a `Link: <…>; rel="canonical"` header. The MCP server sends `noindex` on every response (`mcp/nuxt.config.ts`).
- Never put `X-Robots-Tag` in `SECURITY_HEADERS` or in a rule for `/*`, since the site shares them and would drop out of search. Cloudflare keeps only the last of two `_headers` rules with the same pattern, so add a header to the path's `routeRules` when it has one there. `pnpm check-seo` fails on both.
- `robots.txt` lets every crawler in and names each AI crawler, answer engines and training crawlers alike (`AI_CRAWLERS` in `nuxt.config.ts`), since the guidelines are open (CC BY 4.0) and gain from being found and quoted. Docus writes it with `@nuxtjs/robots`, so change it in `nuxt.config.ts`. Keep to the directives Lighthouse knows, like `User-agent`, `Allow`, `Disallow` and `Sitemap`: it fails `robots.txt` on any other, like `Content-Signal`, and every page loses its SEO 100. That's why `agentDiscovery.robots.aiPolicy` is off: Docus's agent discovery would add a Content-Signal line and its own crawler list. `pnpm check-seo` checks this too.
- `llms.txt` opens with the homepage's description (`SITE_DESCRIPTION` in `app/data/site.ts`) as its summary, and `server/plugins/llms-titles.ts` links each layer page by its `seo.title`.
- The sitemap (`server/routes/sitemap.xml.ts`) dates the homepage and each docs page by the last commit that changed its source file (`server/lib/git.ts`), the changelog by its entries and the blog by its posts.
- A shared link shows a 1200 × 630 image. The docs pages and the changelog generate theirs with `nuxt-og-image`, at the size `ogImage.defaults` in `nuxt.config.ts` sets. The homepage's is `public/share.png`, a screenshot of its hero at 1200 × 630, with the header's links, the button, the scroll hint and the HUD hidden. Take it again when the hero changes, and keep it under 300 KB (a 256-color PNG is).
- Every control needs a name, even an icon-only button. `@uxfront/layer-docs` replaces Docus's mobile menu toggle with one named "Open menu" or "Close menu", and `app/components/docs/DocsPageHeaderLinks.vue` names the page menu's chevron, since Docus's have none.
- Code is highlighted with GitHub's high-contrast themes, which `@uxfront/layer-docs` sets, since every token color in them reaches 4.5:1 on the code blocks in light and dark mode. To switch, set all three keys of `content.build.markdown.highlight.theme` in `nuxt.config.ts` (`default`, `light` and `dark`), and check the new theme's colors first.
- `lighthouserc.mjs` covers the homepage, with the thresholds of the shared `@uxfront/site-checks` preset and SEO at 95. The docs pages are Docus's theme, which scores below 100 in performance, so they're not in it yet. The Lighthouse CI server also doesn't resolve `/docs` to `docs.html` the way Cloudflare does: measure them on `npx wrangler dev` instead.
