---
title: The Layout page
description: A new Foundations page on how wide text gets, how many columns fit and why the order on the screen has to match the code, in plain CSS.
date: 2026-12-29T07:22:00Z
category: Foundations
link:
  label: Read the Layout page
  to: /docs/foundations/layout
---

Every component sits in a layout, and until now the standard only said how to lay out a set of cards. The Layout page covers the rest: text that's comfortable to read, columns that fit the room there is, and one order for everyone.

## New

- Text gets a width of `50ch`. We measured it in six languages and three fonts, and every line stayed under 80 characters.
- Columns follow the room around them, so the same grid has three in a wide box and one in a side panel, with no media query and no script.
- Three layouts are ready to copy: an article, a set of cards, and a main column beside a narrower one.
- A checklist of 15 rules covers small screens, larger text, lists, right-to-left languages and print. We haven't tried it with a screen reader or on paper yet.

## Improved

- The [Card](/docs/components/card), the [Carousel](/docs/components/carousel) and the [Tabs](/docs/components/tabs) link to it where they send you to a grid.
