---
title: The Context Menu
description: A new component page, on a menu that opens where people right-click, works from the keyboard and by touch, and leaves the browser's own menu on text.
date: 2026-12-23T12:00:00Z
category: Components
link:
  label: Read the Context Menu page
  to: /docs/components/context-menu
---

A context menu opens the actions for a file, a row or a shape right where people press. It also takes the browser's own menu away, and it's hidden, so it's easy to build one that people can't copy text around or never find. The Context Menu page walks you through building one the right way, beside a button people can see.

## New

- A right-click, `Shift+F10`, the Menu key and a long press all open it, on a Mac too, where no browser turns `Shift+F10` into a right-click.
- The browser's menu stays on text fields, on selected text, with `Shift` held and outside the things the menu is for.
- It holds the Dropdown Menu's items, so you write your actions once and put them in both menus.
- `Escape`, `Tab` and running an item give focus back to the thing the menu was for, before the item's action runs.
- It comes with its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Dropdown Menu's page says when a context menu helps too, and its reference implementation shares its keys with the Context Menu, from `menu.ts`. It works as before, and now closes when a Context Menu opens.
