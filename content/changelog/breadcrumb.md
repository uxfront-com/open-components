---
title: The Breadcrumb
description: A new component page, on a trail that shows where a page sits in the site, wraps on a phone and tells screen readers which page is the current one.
date: 2026-12-23T16:50:00Z
category: Components
link:
  label: Read the Breadcrumb page
  to: /docs/components/breadcrumb
---

Breadcrumbs show where a page sits in a site, and take people back up a level. They often go wrong for people who can't see them: every slash is read out, or nothing says which page is the current one. The Breadcrumb page walks you through building one that works for everyone.

## New

- The last step is the current page. It stays a link with its `href`, so people who move by `Tab` still reach it, and it's in heavier text with no underline.
- A long trail wraps, and a step's name is never cut off.
- `maxItems` puts the middle of a very deep trail behind a "…" button. It opens in place, before any script runs.
- The `item` slot takes your router's link, and `separator` takes a character or an icon in place of the chevron.
- The page has a snippet for the structured data that search engines read, and says where it still shows.
- It comes with 32 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Link page now says how a breadcrumb shows the current page, and links to the Breadcrumb.
- The Roadmap links to the Breadcrumb.
