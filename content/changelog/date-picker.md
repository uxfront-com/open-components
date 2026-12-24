---
title: The Date Picker
description: A new component page, on a date field that reads what people type, says what's wrong with a date and opens a calendar when they'd rather pick.
date: 2026-12-24T01:30:00Z
category: Components
link:
  label: Read the Date Picker page
  to: /docs/components/date-picker
---

A date picker is a field for a date or a range that people type, or pick from a calendar. Most of them get the typing wrong: they take one format, turn February 30 into March 2, or leave people to guess whether 3/4 is in March or April. The Date Picker page walks you through building one that people can type in.

## New

- It reads dates the way people write them, in the order of their language, and shows each one back in words.
- A date it can't read is an error that says what to enter, and the text stays as it was typed.
- Typed dates obey the same limits and closed days as the ones people press, and give the same reasons.
- A range has two labeled fields and one calendar.
- Before the script runs, and on Astro, people get the browser's own date field, and a date they enter early is kept.
- It comes with 61 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Calendar and the Input pages now point to the Date Picker for a date people type or pick.
