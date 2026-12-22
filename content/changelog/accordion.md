---
title: The Accordion
description: A new component page, on an accordion that opens before any script loads, that people can find by heading and that never closes what they're reading.
date: 2026-12-22T19:00:00Z
category: Components
link:
  label: Read the Accordion page
  to: /docs/components/accordion
---

Accordions let people open the sections they need, like the questions in an FAQ, and most of them are built by hand when the browser already has one. The Accordion page walks you through building one from `<details>`, so it works before your script loads, and says when to show the content instead.

## New

- Each section is a `<details>` with a real heading in its `<summary>`, at the level you pick. The browser opens it, closes it and tells screen readers which it is.
- Several sections can be open at once. If you give the Accordion a `name`, one opens at a time, and the header people pressed stays on screen as the one above closes.
- Nothing in a closed section takes focus or is read out. Find in page and links open the section they lead to, where the browser can, and every section prints.
- The page says what each screen reader does with the heading, and that TalkBack with Chrome still drops it.
- It comes with its own contract, live examples and a tested reference implementation.
