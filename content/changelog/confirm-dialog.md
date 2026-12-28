---
title: The Confirm Dialog
description: A new component page, on a dialog that asks a yes or no before something people can't undo, from one call that waits for the answer.
date: 2026-12-28T23:32:00Z
category: Components
link:
  label: Read the Confirm Dialog page
  to: /docs/components/confirm-dialog
---

A question before a delete is often the last thing between people and lost work, and many of them say yes to a quick `Enter`. The Confirm Dialog page walks you through building one that only takes a clear yes, and starts with when an Undo is the better choice.

## New

- `await confirmDialog({ … })` asks from anywhere, and gives `true` or `false`. It never rejects.
- Focus starts on the button that changes nothing, for every question.
- Give it the action, and the question stays open until it's done. A second press doesn't run it twice, and an error shows inside the question.
- Questions wait for each other, and none is left without an answer.
- After a delete, focus goes to the nearest thing left, or to the element you name.
- With no script, a page asks. The Astro examples show it.
- It comes with its own contract, live examples and a tested reference implementation. We haven't tried it with a screen reader yet.

## Improved

- Every page that says to ask first, like the [Dialog](/docs/components/dialog), the [Button](/docs/components/button) and the [Dropdown Menu](/docs/components/dropdown-menu), links to the Confirm Dialog.
