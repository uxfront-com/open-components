---
title: The Calendar
description: A new component page, on a calendar that keeps the right day in every time zone, works from the keyboard and says why a day can't be picked.
date: 2026-12-23T03:40:00Z
category: Components
link:
  label: Read the Calendar page
  to: /docs/components/calendar
---

A calendar shows a month and lets people pick a day from it, or a range of days. It often goes wrong in ways you only hear about later: a booking saved a day early, 30 tab stops in a row, a gray day that never says it's sold out. The Calendar page walks you through building one the right way, and says when a date is better typed.

## New

- Every date is a plain string, like `"2026-12-23"`, so it's the same day in every time zone.
- The days are one tab stop. The arrow keys, `Home`, `End`, `PageUp` and `PageDown` move between them, and follow the reading direction.
- A day people can't pick still takes focus, and says why.
- A range takes two presses, with no dragging, and stops at days that are booked or closed.
- The names, the digits, the first day of the week and the months follow the language, in eight calendar systems.
- It comes with 59 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Input page now points to the Calendar for picking a date from a month on the page.
