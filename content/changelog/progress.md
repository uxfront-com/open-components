---
title: The Progress
description: A new component page, on a progress bar that shows how far along a task is, and says so to screen readers without interrupting them.
date: 2026-12-22T16:40:00Z
category: Components
link:
  label: Read the Progress page
  to: /docs/components/progress
---

Progress bars tell people whether to wait or come back later, and they're easy to get wrong for anyone who can't see them: a bar that's never mentioned, one that says 100% too early, or a page that reads out every change. The Progress page walks you through building one that avoids all three.

## New

- You pass `value` and `max` in your own unit, like 3 of 10 files. Screen readers get a whole percentage, rounded down, so it says 100% only when the task is done.
- With no `value`, the bar moves and exposes none. When a value arrives, the same bar shows it.
- The Progress announces nothing. The page has one status message for the start, a few milestones and the end, and the standard says how often to speak.
- Its nine colors all have 3:1 against the track, in light and dark mode.
- [Loading regions](/docs/components/progress/ux#loading-regions) covers `aria-busy` for any part of the page that loads, whether it shows a Progress, a Spinner or a skeleton.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The Spinner links to the Progress wherever it names a progress bar, and both say what to do about a wait of over 10 seconds that nobody can measure.
- The Spinner's answer on `aria-busy` now warns against putting it on a status message, where it can stop the message from being read.
- The Roadmap now links to the Progress.
