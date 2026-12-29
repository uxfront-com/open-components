---
title: The Avatar Group
description: A new component page, on a group of overlapping faces whose "+3" says who it hides, by mouse, touch and keyboard, and never covers the focus ring.
date: 2026-12-24T23:55:00Z
category: Components
link:
  label: Read the Avatar Group page
  to: /docs/components/avatar-group
---

An avatar group is a row of faces and a "+3", and the "+3" is where it goes wrong. It's often plain text, or a tooltip that a phone never shows, so nobody learns who the other three are. The Avatar Group page walks you through building one that tells everybody.

## New

- The count is a button that opens the hidden names in a Popover, so it works by mouse, touch and keyboard. It can also link to a page that lists everybody.
- Screen readers hear a list with a name, one person at a time, then "+3 more people".
- The first face is on top, in both reading directions, and no face covers any part of the focus ring.
- Each face that's a link keeps at least 24 by 24 pixels to press, at all five sizes.
- When people come and go, the faces and the count agree, focus stays in the group, and nothing is announced.
- It comes with 30 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Avatar page now links to the Avatar Group for people in a row.
