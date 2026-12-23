---
title: The Field Group
description: A new component page, on joining inputs, selects and buttons into one bar that keeps every border and focus ring whole.
date: 2026-12-23T12:50:00Z
category: Components
link:
  label: Read the Field Group page
  to: /docs/components/field-group
---

Field groups join separate controls that do one task together, like a currency, an amount and Convert, or Save with a menu of more ways to save. It's easy to end up with a focus ring cut in half or an error with three red sides. The Field Group page walks you through joining them, and says when a Field, a Toggle Group or an Input's own slots fit better.

## New

- Every control keeps its four borders and its whole focus ring, next to a button of the same color too.
- Two solid buttons side by side show a line between them, at rest, hovered and pressed.
- A control joins however deep it sits, in a Field too, and a popover, a menu or a tooltip in the group keeps its own look.
- `orientation="responsive"` turns a row that won't fit on a phone into a column.
- The page says who hears a group's name, and who doesn't.
- It comes with 38 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The [Field](/docs/components/field) hands its slot what the main control of a Field Group needs, so its label, hint and error work around a group.
- The Button, Dropdown Menu, Context Menu, Input, Slider, Toggle Group and Field pages now point to the Field Group where it fits better.
