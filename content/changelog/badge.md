---
title: The Badge
description: A new component page, on a badge that marks a status or a count, and that says the same thing to people who can't see its color or its place.
date: 2026-12-22T16:32:00Z
category: Components
link:
  label: Read the Badge page
  to: /docs/components/badge
---

Badges mark a status or a count, like "New" or "3", and the "3" is where most of them go wrong: a screen reader reads the number and nothing about what it counts. The Badge page walks you through building one that says "3 unread messages" to the people who need it, and shows "3" to everyone else.

## New

- A badge is plain text in a `<span>`, so you can put it in a button, a tab or a heading, and its text joins their name.
- Its `accessibleLabel` is hidden text and not an `aria-label`, since most of the screen readers tested ignore an `aria-label` there.
- The page covers "99+", zero, badges that only show an icon, and a count that changes. Your page announces the change, and the Badge never does.
- It has the Button's seven colors and four of its variants, and its text passes 4.5:1 in all of them, in light and dark mode.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The Roadmap, the Tag and the Card now link to the Badge.
