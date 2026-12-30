---
title: The Toolbar keeps its tab stop
description: The Toolbar's reference implementation fixes two focus bugs, so Tab always reaches the bar, and a bar that was hidden comes back to the last tool used.
date: 2026-12-30T11:30:00Z
category: Components
link:
  label: Read the Toolbar's keyboard section
  to: /docs/components/toolbar/ux#keyboard
---

The Toolbar's reference implementation lost its tab stop in two cases, and both are fixed. If you copied `tools.ts`, copy it again.

## Fixed

- `Tab` and `Shift+Tab` no longer pass the bar by after a style, like `visibility: hidden`, hides the tool that had the tab stop. The tab stop moves to the tool beside it.
- A bar that was hidden and shown again, like an editor in a tab panel, comes back to the last tool people used. Before, it came back to the first tool. It does the same after `inert` or `aria-hidden` turned the whole bar off for a while.
- The UX page now says which tool has the tab stop after the bar was hidden.
