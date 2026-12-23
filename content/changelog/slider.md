---
title: The Slider
description: A new component page, on a slider for one value or a range that people can set with a press, a drag or the keyboard, and hear in words.
date: 2026-12-23T04:00:00Z
category: Components
link:
  label: Read the Slider page
  to: /docs/components/slider
---

Sliders make a rough value quick to pick, and they often leave people out: one that only works with a drag, two thumbs that get stuck on one spot, or a time that's read out as "1170". The Slider page walks you through building one that avoids all three.

## New

- One component takes one value, or a range with two thumbs. Each thumb is a native range input, invisible over the track you draw.
- One press on the track sets the value. In a range, it moves the nearer thumb, and two thumbs on one spot always come apart.
- `valueText` puts the value in words, like "$20" or "7:30 PM".
- The value updates during a drag, and `commit` fires once at its end. That's the one to save on.
- A range in a form sends both values under one name, the lowest first.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The [Field](/docs/components/field) gives its label an `id`, its own with `-label` after it. A control that's a group, like a range, takes its name from it.
- The Input's page says when a Slider is the better choice, and links to it.
- The Roadmap now links to the Slider.
