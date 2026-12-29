---
title: The Toolbar
description: A new component page, on a bar of tools with one tab stop, whose arrow keys move between them and change nothing.
date: 2026-12-29T07:25:00Z
category: Components
link:
  label: Read the Toolbar page
  to: /docs/components/toolbar
---

Toolbars keep the tools for one thing close together, like the ones that format your text. Many have a tab stop for every button, or say they're a toolbar and have no arrow keys. The Toolbar page walks you through building one that people cross with one press of `Tab`, and says when a Field Group, a Toggle Group or a plain row fits better.

## New

- Your tools go in as they are: buttons, links, checkboxes, toggle groups, menus and selects. None of them has to know it's in a toolbar.
- The arrow keys pick nothing and open nothing on the way, even across radios and menus.
- When a tool turns off, hides or goes away, focus moves to the one beside it, and a key that's still held doesn't press it.
- Tools that don't fit wrap onto another row, so nothing scrolls sideways on a phone.
- Until its script runs, it's a named group with a tab stop on every tool.
- The page also covers a bar that appears when people select things, and the way into a toolbar from a text editor and back.
- It comes with 38 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Toggle Group and Field Group pages now say who handles the arrow keys in a toolbar, and every page that sends people to a toolbar links to this one.
