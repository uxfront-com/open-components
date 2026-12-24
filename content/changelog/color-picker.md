---
title: The Color Picker
description: A new component page, on a color field that reads what people paste, says each color in words and has a panel that works with a press, a key or a drag.
date: 2026-12-24T23:50:00Z
category: Components
link:
  label: Read the Color Picker page
  to: /docs/components/color-picker
---

A color picker is a field for one color that people type or paste, or pick from a panel by eye. Most of them only work for people who can see the color and drag a thumb. The Color Picker page walks you through building one that everyone can use.

## New

- It reads the formats people paste, like `rgb(59 130 246)` and `oklch()`, and your form still gets a hex.
- It says each color in words, like "vibrant blue", under the field and on every slider.
- The square works with the arrow keys and single presses, and it keeps the hue while people pass through gray or black.
- Text that isn't a color is an error that says what to enter, and the last color stays.
- Before the script runs, and on Astro, a color picker that has a color is the browser's own color field, and a color people enter early is kept.
- It comes with 65 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Input and the Slider pages now point to the Color Picker for a color.
