---
title: The Tree View
description: A new component page, on a tree people browse with a keyboard, that says how deep they are and loads branches without losing their place.
date: 2026-12-23T04:00:00Z
category: Components
link:
  label: Read the Tree View page
  to: /docs/components/tree-view
---

People browse nested items in a lot of apps, like files, folders and pages, and HTML has no element for it. The Tree View page walks you through building one that has a single tab stop, answers to the arrow keys and keeps people's place as branches open, load and close. It also says when a tree is the wrong choice, starting with your site's navigation.

## New

- People select nothing, one item, or several with a box on each. Checking a branch checks everything in it.
- A branch can load its items when it's opened. It says when it's loading, empty or failed, and a press on the message tries again.
- Items can be real links, so a middle click opens a new tab.
- Long names wrap, and five levels fit a phone.
- It comes with 52 rules, a contract, live examples and a tested reference implementation.

Nobody has tried it with a screen reader yet. The UX page has what other people reported, with the year of each test.

## Improved

- The Accordion's UX page points to the Tree View for nested items, and the Dropdown Menu's for picking a folder to move something to. The Roadmap checks it off.
