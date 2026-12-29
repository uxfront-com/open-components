---
title: The Navigation Menu
description: A new component page, on a site's main navigation with sections that open on a press, work with no script and tell people where they are.
date: 2026-12-25T00:10:00Z
category: Components
link:
  label: Read the Navigation Menu page
  to: /docs/components/navigation-menu
---

A site's main navigation is on every page, and it often goes wrong for people. Panels open when nobody asked for them, and on a phone nothing opens until a script has loaded. The Navigation Menu page walks you through building one that works for everyone.

## New

- Sections open on a press, by mouse, touch or keyboard. Hover opens nothing, and the arrow keys keep scrolling the page.
- Every link is in reach before the script runs, and with no script at all.
- On a small screen, the list folds behind a Menu button, and sections open in place.
- An open section closes when focus leaves it, so it never covers the button people have moved to.
- `current` marks the page people are on and the section it's in, with a line as well as color.
- The `item` slot takes your router's link, or a link with a picture in it.
- It comes with 38 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Dropdown Menu, Accordion, Tabs, Tree View, Command Palette and Drawer pages now send a site's navigation to the Navigation Menu.
- The Roadmap links to the Navigation Menu.
