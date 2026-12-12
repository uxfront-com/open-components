---
title: The Dropdown Menu
description: A new component page, on a menu of actions behind one button that works with a keyboard, a screen reader and a Tooltip on its trigger.
date: 2026-12-12T12:00:00Z
category: Components
link:
  label: Read the Dropdown Menu page
  to: /docs/components/dropdown-menu
---

A dropdown menu tucks a few actions behind one button, like "More actions" with Edit, Duplicate and Delete. It's easy to get almost right: arrow keys that don't move, focus that's lost when the menu closes, and a menu that's really a list of links or a way to pick a value. The Dropdown Menu page walks you through building one the right way, and says when another component fits better.

## New

- The trigger opens the menu with `popovertarget`, so it works before any script loads, and the menu sits in the top layer without blocking the page.
- Every way of opening it moves focus to an item, a click included. The arrow keys, `Home`, `End` and typing a letter move between items, and disabled items stay in reach.
- Running an item gives focus back to the trigger before its action runs, so a Dialog it opens returns focus there. `Escape` and `Tab` close the menu, and `Escape` inside a Dialog closes only the menu.
- Checkbox and radio items toggle with `Space` and keep the menu open, so people can set a few options in a row.
- It comes with its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Tooltip now steps aside while its trigger's popup is open, so it no longer covers the menu or takes its first `Escape`. That's the new rule `tooltip/yields-to-popup`.
- The Select shares its typeahead with the Dropdown Menu, and works as before.
- The Tooltip, the Popover, the Select and the Dialog now link to the Dropdown Menu.

## Changed

- The contract's JSON Schema has an optional `subcomponents` field, for a component made of parts, like the Dropdown Menu's items and groups.
