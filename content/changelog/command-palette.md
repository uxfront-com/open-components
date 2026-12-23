---
title: The Command Palette
description: A new component page, on a command palette that runs the right command, talks to screen readers and gives focus back when it's done.
date: 2026-12-23T05:50:00Z
category: Components
link:
  label: Read the Command Palette page
  to: /docs/components/command-palette
---

Command palettes let people run any command in an app by typing a few letters of its name, and most of them leave out screen readers and phones. The Command Palette page walks you through building one on the Dialog, and says when a Combobox or a menu fits better.

## New

- `⌘K` or `Ctrl+K` opens it from anywhere, and you can change that or turn it off. The page lists what those keys already do in each browser, and why you still need a button.
- The best match is highlighted as people type, so a few letters and `Enter` run a command. With results from your server, `Enter` waits until they're for the text in the field.
- A command can open a second step, like "Assign to…". `Escape` clears the text, goes back, then closes, one step for each press.
- The palette closes and gives focus back first, and then the command runs, once.
- It comes with its own contract, live examples and a tested reference implementation.
