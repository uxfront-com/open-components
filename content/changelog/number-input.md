---
title: The Number Input
description: A new component page, on a field for an exact amount that reads the numbers people type, steps to the next one and never changes one without a word.
date: 2026-12-24T23:20:00Z
category: Components
link:
  label: Read the Number Input page
  to: /docs/components/number-input
---

A number input is a field for an exact amount, like a quantity, a price or a weight. Many of them get in the way: they turn a 12 into an 8, change the number as people scroll past it, or read a German price a hundred times too high. The Number Input page walks you through building one that people can trust with a number.

## New

- It reads numbers the way people write them, in the separators and digits of their language, and the form sends `1234.5` in all of them.
- A number past a limit is an error that says what to enter, and the text stays as it was typed.
- The arrow keys and two buttons step to the next allowed number, and three steps of 0.1 make 0.3.
- The scroll wheel never changes the number.
- Before the script runs, and on Astro, people get the browser's own number field, and a number they enter early is kept.
- It comes with 61 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Input, OTP Input, Slider and Field Group pages now point to the Number Input for an exact amount.
- The Slider's `slider/exact-values` rule now takes a Number Input beside a Slider too. A page that met it before still does.
