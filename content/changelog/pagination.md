---
title: The Pagination
description: A new component page, on a pagination that keeps people's place on the last page, says which page they're on and holds still under the pointer.
date: 2026-12-23T17:20:00Z
category: Components
link:
  label: Read the Pagination page
  to: /docs/components/pagination
---

Most paginations look fine and go wrong after the first press. Next disappears on the last page and takes a keyboard user's place with it, or the page changes and a screen reader says nothing. The Pagination page walks you through building one that avoids both.

## New

- Every page with an address is a link, so people can open it in a new tab, copy it and come back to it. Without `href`, the controls are buttons.
- Previous and Next stay where they are at both ends, disabled and still focusable, so nobody loses their place.
- The row has the same number of entries on every page, so Next holds still while people press it.
- The page someone asked for is announced once, when it's there and not before.
- It works with a total nobody knows, wraps on small screens and reads right in every language.
- It comes with 38 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Table page now links to the Pagination where it splits a long table into pages.
