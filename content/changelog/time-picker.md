---
title: The Time Picker
description: A new component page, on a field that reads times however people type them, says what it understood and suggests times in a list.
date: 2026-12-24T23:20:00Z
category: Components
link:
  label: Read the Time Picker page
  to: /docs/components/time-picker
---

A time picker is a field for a time that people type, or pick from a list. Most of them take one format, let a wrong AM slip by and hide the taken times without a word. The Time Picker page walks you through building one that people can type in, and that says what it understood.

## New

- It reads `9`, `930`, `9.30`, `9pm` and `21:30` in every language, and says the time back with its part of the day, like "9:30 at night".
- Its list suggests a time every 30 minutes, and people can type any minute in between.
- A taken time stays in the list with its reason, so people know why they can't have it.
- Opening hours can go past midnight, and a night shift is two Time Pickers side by side.
- Before the script runs, and on Astro, people get the browser's own time field, and a time they enter early is kept.
- It comes with 67 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Calendar page now points to the Time Picker for a time.
