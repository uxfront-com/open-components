---
title: The Stepper
description: A new component page, on a stepper that says each step's state in words, takes people back to a step and fits eight steps on a phone.
date: 2026-12-25T00:30:00Z
category: Components
link:
  label: Read the Stepper page
  to: /docs/components/stepper
---

A stepper looks like a row of circles, and most of it is easy to get wrong. A finished step is only told apart by its color, a step people can't go to yet looks like a button, and eight names push the form off a phone's screen. The Stepper page walks you through building one that avoids all three.

## New

- The page says when a task needs a Stepper, and when "Step 2 of 4", a Progress or Tabs does better.
- Each of the five states has a mark and words of its own, so nobody needs to see the color.
- People can go back to any step they've reached. A step they haven't reached is plain text.
- With little room, it becomes a row of marks under one line. Pressing the line opens every name, with no script.
- The DX page has the code for a page per step with your router, and for steps that change in place.
- It comes with 46 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Tabs, Pagination, Progress, Spinner and Accordion pages now link to the Stepper where a task has steps.
