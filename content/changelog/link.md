---
title: The Link
description: A new component page, on a link that people can tell from the text around it, that says where it goes and that works with any router.
date: 2026-12-22T16:30:00Z
category: Components
link:
  label: Read the Link page
  to: /docs/components/link
---

Links take people to another page, a section or a file, from a sentence, a list or a menu. The Link page walks you through building one that never relies on its color, says when it opens a new tab and works with your router.

## New

- The Link has two variants. `inline` is underlined in a sentence, and `standalone` is for places that already show it's a link, like a menu, with at least 24 × 24px to press.
- With `target="_blank"`, it ends with the visible words "(opens in new tab)", so everyone gets the same warning.
- It always renders an `<a href>`, and a router's click handler gets the browser's own event. The page has a snippet for each framework.
- There's no disabled link and no icon-only one. The page says what to use instead.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The Button's "Button or link?" table now sends links in a sentence, a list or a menu to the Link. The Button with `href` is for a call to action.
- The Roadmap, the Tag and the Card now link to the Link.
