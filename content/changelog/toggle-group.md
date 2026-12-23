---
title: The Toggle Group
description: A new component page, on a row of toggles that shows what's on, and says when picking one turns the others off.
date: 2026-12-23T05:26:00Z
category: Components
link:
  label: Read the Toggle Group page
  to: /docs/components/toggle-group
---

Toggle groups put a few short choices side by side, like Bold and Italic, or a list and a map. Some let several be on and some only one, and most look and sound the same either way. The Toggle Group page walks you through building both, and says when a Radio Group, a Checkbox Group, Tabs or a Switch fits better.

## New

- With one on, the items are the browser's own radios, so screen readers say that the choices exclude each other. With `multiple`, they're buttons with `aria-pressed`.
- An item that's on swaps its fill and its text, and never looks like one under the pointer.
- The keys are the browser's own. The page says what each one does, and where Safari differs.
- It sends its value with a form, goes back to where it started on a reset, and works before any script loads.
- Rows and long labels wrap, so nothing scrolls sideways on a phone.
- It comes with 47 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Button, Switch, Tag, Tag Group, Radio Group, Checkbox Group, Tabs and Field pages now point to the Toggle Group where it fits better.
