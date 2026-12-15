---
title: A script can bind the Tooltip's trigger
description: A Tooltip that finds its trigger by script now clearly meets the standard, as long as the trigger stays the element you render, with no wrapper added.
date: 2026-12-15
category: Components
link:
  label: Read how the trigger gets its props
  to: /docs/components/tooltip/dx#composable
---

Some Tooltips hand their trigger props to bind, and others find it by script, like from its `id`. The Tooltip's rule on triggers only named the first way, so it wasn't clear whether the second one met it. It does, and the rule now says so.

## Improved

- `tooltip/trigger-props` now reads "The trigger is the element you render, with no wrapper element added, whether it binds the Tooltip's props itself or the Tooltip binds them by script". The rule ID is the same, and a Tooltip that met the rule before still does.
- The Tooltip's Developer Experience page says why a script meets the rule, and what it costs you: your type checker can't tell whether an `id` matches an element.
- The Tooltip's contract says that a Tooltip that finds its trigger by script needs no slot for it.
