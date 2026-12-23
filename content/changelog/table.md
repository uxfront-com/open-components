---
title: The Table
description: A new component page, on a native table that people can sort, select in and scroll on a phone, and that says so when it's empty or fails to load.
date: 2026-12-23T04:40:00Z
category: Components
link:
  label: Read the Table page
  to: /docs/components/table
---

Tables let people compare things side by side, like the members of a team or last month's invoices. They're easy to get wrong for anyone who can't see the whole grid at once. The Table page walks you through building one on the browser's own `<table>`, from your columns and rows.

## New

- Every column has a header and the first cell names its row, so screen readers say both as people move around. It's a table and never a grid.
- People sort with a button in the header. Your app orders the rows, since only your app has all of them, and the new order is announced once they're there.
- A checkbox in each row is named after it. The one in the header selects the rows people can see, and rows on other pages stay selected.
- A table that's too wide scrolls in a region of its own, with the arrow keys too, and the page stays still. The headers and the first column can stay in view.
- Loading, empty and failed each show in words and are announced. When a button goes away with its row, focus moves to the table.
- It comes with its own contract, live examples and a tested reference implementation.
