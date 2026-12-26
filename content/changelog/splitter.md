---
title: The Splitter
description: A new component page, on a splitter that lets people size two panels with a drag, two buttons or the keyboard, and fold one of them away.
date: 2026-12-26T02:30:00Z
category: Components
link:
  label: Read the Splitter page
  to: /docs/components/splitter
---

Splitters give people more room for the panel they're working in, and most of them only work with a mouse. Many screen readers can't move one at all. The Splitter page walks you through building one that anyone can move, and says when a fixed layout or a fold is enough.

## New

- The handle is a native range input, drawn as a line with a grip. The page says why it isn't the separator the APG has.
- A press on the handle shows two buttons that move it a step, for people who can't drag.
- The arrow keys move the handle the way they point, right to left and with one panel over the other too.
- One panel can fold. The handle stays, and brings it back at the size it had.
- `commit` fires once a change is over. The page saves the size in a cookie, so the server gets the first paint right.
- On a narrow screen, side by side panels stack.
- It comes with its own contract, live examples and a tested reference implementation. We haven't tried it with a screen reader yet.

## Improved

- The [Slider](/docs/components/slider), the [Sidebar](/docs/components/sidebar) and the [Drawer](/docs/components/drawer) say when a Splitter is the better choice, and link to it.
