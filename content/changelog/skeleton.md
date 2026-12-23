---
title: The Skeleton
description: A new component page, on a skeleton that holds the layout while content loads, moves nothing when it arrives and leaves the words to the page.
date: 2026-12-23T16:20:00Z
category: Components
link:
  label: Read the Skeleton page
  to: /docs/components/skeleton
---

Skeletons are there so a page holds still while it loads, and many of them make it jump by a few pixels anyway. Some can't be seen in dark mode, and screen reader users often hear nothing at all. The Skeleton page walks you through building one that avoids all three.

## New

- A line of the skeleton is a real line of the text around it, so nothing moves when the text arrives, at any font size.
- Three shapes cover text, round things and boxes, and a class sets the size of the last two.
- The fill has at least 1.4:1 on a page and on a card, in light and dark mode, and 3:1 when someone asks for more contrast.
- The pulse ends by itself after 4 seconds, and never starts with reduced motion.
- The page says when to use a skeleton, a Spinner, a Progress or nothing, and what to do when a load fails.
- It comes with 30 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Spinner, Card and Progress pages now link to the Skeleton wherever they recommend one.
