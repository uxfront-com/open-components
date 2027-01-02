---
title: The Page Hero
description: A new component page, on the top of a home page or a landing page, with its heading, its image, its actions and how it fits a phone.
date: 2027-01-02T14:45:00Z
category: Components
link:
  label: Read the Page Hero page
  to: /docs/components/page-hero
---

A page hero says what a page is about and what to do first. Many have a heading that says "Welcome", text that disappears over a photo, or two columns squeezed side by side on a phone. The Page Hero page walks you through building one that does none of those, and says when a heading and a sentence are enough.

## New

- Its heading is an `<h1>` by default, and `headingLevel` changes it. The line above the heading is a paragraph, so it isn't one more stop for people who go from heading to heading.
- The image goes under the text or beside it, and never before it in the code. Two columns become one when each has less than `20rem`.
- Your own `<img>` goes in a slot. The page says when its `alt` is empty, and how to make it load early with nothing moving around it.
- Two variables set the background and the text color. The page says which actions stay readable on a hero that's dark in light mode too.
- It works with no script, at 320px wide and in a right-to-left page.
- It comes with 26 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The App Layout's, the Card's and the Layout foundation's pages now send you to the Page Hero for the top of a landing page.
