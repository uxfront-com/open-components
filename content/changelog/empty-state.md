---
title: The Empty State
description: A new component page, on an empty state that says why there's nothing here, is heard once after a search and keeps people's place after a delete.
date: 2026-12-24T23:10:00Z
category: Components
link:
  label: Read the Empty State page
  to: /docs/components/empty-state
---

An empty state is a picture and a few words, and what goes wrong is around it. It shows while the page is still loading, it says nothing to screen reader users after a search, and the keyboard focus gets lost when the last item goes. The Empty State page walks you through building one that avoids all three.

## New

- The page says when to use an Empty State, and when the Table, the Combobox, the Command Palette or the Tag Group already says enough.
- Five kinds, from nothing yet to failed to load, each have their words and their action in one table.
- It's silent by default, and `announce="polite"` says it once when a search finds nothing.
- Two rules say where focus goes, after "Add project" and after the last "Delete", with the code in every framework.
- Three sizes fit a Card or a Table, a panel and a page, and long words wrap at 320px.
- It comes with 31 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Alert, Toast and Tag Group pages now link to the Empty State where it's the better choice.
