---
title: The Drawer
description: A new component page, on a drawer that opens on the right edge in every language, keeps the page out of the way and always lets people leave.
date: 2026-12-23T03:30:00Z
category: Components
link:
  label: Read the Drawer page
  to: /docs/components/drawer
---

Drawers hold a longer task on an edge of the screen, like filtering a list, and most of them are built apart from the dialog they really are. The Drawer page walks you through building one on the Dialog, so focus, `Escape` and the backdrop work the same way, and covers what the edge changes.

## New

- The Drawer opens on the `start`, `end`, `top` or `bottom` edge. `start` and `end` follow the reading direction, so it's on the correct side in Arabic without another prop.
- Its title and close button stay in view at 400% zoom, and its content scrolls between them and clears a phone's notch and home indicator.
- It slides in, and out in the browsers that can, only when people haven't asked for less motion. Focus goes back as soon as it closes, without waiting for the slide.
- The page says why we leave out closing by swipe, and what people need beside it if you add it.
- When you ask before discarding changes, a Dialog opens on top of it, and `Escape` closes one at a time.
- It comes with its own contract, live examples and a tested reference implementation.
