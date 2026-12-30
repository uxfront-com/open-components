---
title: The App Layout
description: A new component page, on the frame around every page of an app, with its landmarks, its skip link, what scrolls and what stays.
date: 2026-12-29T22:40:00Z
category: Components
link:
  label: Read the App Layout page
  to: /docs/components/app-layout
---

An app layout holds an app's top bar, its sidebar and its page. Many have no skip link, cut a long sidebar off at the bottom of the screen, or scroll the page in a box the keyboard can't reach. The App Layout page walks you through building a frame that does none of those, and says when a page needs no frame at all.

## New

- Your Navbar and your Sidebar go in two slots as they are. The frame renders the page's `<main>`, an end panel and a footer.
- It adds the skip link, first in the page. Using it moves focus to the content, and a click on plain text never sends `Tab` back to the top.
- The footer is under the content when the page scrolls, between the side panels. `footerAnchor="frame"` puts it across the bottom, and the side panels end above it.
- The page scrolls by default. `scroll="content"` is for a view that fills the screen, and its region takes focus from the keyboard.
- A header that stays never covers what has focus, and the side panels are as tall as the room under it.
- Under 768px it's one column, and on a screen less than 480px tall nothing stays.
- It comes with 27 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Sidebar's, the Navbar's, the Navigation Menu's and the Layout foundation's pages now say who adds the skip link, how tall a sidebar is under a top bar and where `scroll-padding` goes when a region scrolls.
