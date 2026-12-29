---
title: The List
description: A new component page, on a list that says how many things it holds, opens a row wherever people press it and keeps their place as rows come and go.
date: 2026-12-29T08:30:00Z
category: Components
link:
  label: Read the List page
  to: /docs/components/list
---

Most screens have a list, like messages, members or files, and most lists lose something for somebody. The List page walks you through building one that says how many rows it has, opens a row wherever people press it, and never drops their focus.

## New

- `role="list"` is always there. Safari drops the role from a list with no markers by design, and the attribute keeps it.
- The label is the row's one link or button, and it stretches over the row. A row's actions sit above it, so pressing "Remove" never opens the row.
- The current row has `aria-current` and a bar that still shows in forced colors mode.
- "Load more" moves focus to the first new row, and says how many loaded. The code is there in every framework.
- After a removal, focus goes to the same button in the next row.
- It comes with its own contract, live examples and a tested reference implementation. We haven't tried it with a screen reader yet.

## Improved

- The [Table](/docs/components/table), [Card](/docs/components/card), [Avatar Group](/docs/components/avatar-group) and [Pagination](/docs/components/pagination) pages say when a List is the better choice.
- The Card page now says to add `role="list"` to a list of cards, and not to load more as people scroll.
