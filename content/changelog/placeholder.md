---
title: The Placeholder
description: A new component page, on a box that marks where content will go in a wireframe, says what belongs there and is gone before a release.
date: 2027-01-02T12:30:00Z
category: Components
link:
  label: Read the Placeholder page
  to: /docs/components/placeholder
---

A placeholder marks where content will go on a page that isn't finished. Many are so faint that nobody can read them, cut a long label on a phone, or look like a broken image. The Placeholder page walks you through building one that does none of those.

## New

- It has one prop, `label`, and a slot that takes its place. A class sets its height or its ratio.
- With no label and no size, its box still shows. With a long label, it grows.
- The label has at least 4.5:1 over the pattern, and the edge at least 3:1, in light and dark mode. Both stay in forced colors and in print.
- The page says when to use a Placeholder, a Skeleton or an Empty State, and what to do about an image that failed to load.
- A search and a test, both ready to copy, find every one that's left before a release.
- It comes with 20 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Skeleton's and the Empty State's pages now send you to the Placeholder for content nobody has built yet.
