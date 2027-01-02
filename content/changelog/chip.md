---
title: The Chip
description: A new component page, on putting a count or a dot on the corner of a button, an icon or an avatar, with the same news for screen reader users.
date: 2027-01-02T13:20:00Z
category: Components
link:
  label: Read the Chip page
  to: /docs/components/chip
---

A chip puts a count or a dot on the corner of something else, like the number of unread messages on a bell. Until now, the Badge's page sent you away with no component for it. The Chip page walks you through building one that everyone can read, and that never gets in the way of the button under it.

## New

- What the chip marks says the count in its own name, like "Notifications, 5 unread", and the indicator is hidden from screen readers. People hear it once. In development, the reference implementation warns you when a name leaves the count out.
- A press on the indicator goes through to the button under it.
- The four corners follow the text's direction, and the indicator sits on the edge of square and round things. `inset` keeps it inside a parent that cuts off what overflows.
- When the count clears, the button stays in the page with its focus.
- A ring and an edge keep it visible on any background, in dark mode and in forced colors.
- It comes with 31 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Badge's, the Tag's and the Avatar's pages now send you to the Chip for a count or a dot on a corner.
