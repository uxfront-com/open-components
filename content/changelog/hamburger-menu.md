---
title: The Hamburger Menu
description: A new component page, on the button that opens a site's navigation, with one name, a state people can hear and links that work with no script.
date: 2026-12-29T07:20:00Z
category: Components
link:
  label: Read the Hamburger Menu page
  to: /docs/components/hamburger-menu
---

On a phone, every page of a site is often behind one button with three bars. When it has no name or does nothing until a script loads, people can't get anywhere. The Hamburger Menu page walks you through building one that works for everyone.

## New

- The button is named "Menu", the same open and closed. `aria-expanded` says which one it is.
- `showLabel` puts the word beside the bars, and we recommend it wherever there's room.
- It opens a list in place, with no script, or a Drawer with its own close button. The page has the attributes for both, and says where focus goes.
- The bars turn into an X, at once for people who prefer less motion, and they stay visible in Windows contrast themes.
- On touch screens, every size has a hit area of at least 44 × 44px.
- It comes with 31 rules, its own contract, live examples, a playground and a tested reference implementation. We haven't tried it with a screen reader yet.

## Improved

- The Navigation Menu, Sidebar, Drawer and Button pages now link to the Hamburger Menu where they mention its button.
