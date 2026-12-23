---
title: The Alert
description: A new component page, on an alert that tells people something important right on the page, and is announced only when it has just appeared.
date: 2026-12-22T16:50:00Z
category: Components
link:
  label: Read the Alert page
  to: /docs/components/alert
---

Alerts tell people something important, right on the page, and most of them go wrong when they speak: a tip that interrupts on every page load, an error nobody hears, a close button read out as part of the message. The Alert page walks you through building one that's heard once, when it matters, and stays until it's resolved.

## New

- An alert is silent by default, since one that's there when the page loads is read in its place. For one that has just appeared, `announce` takes `polite` or `assertive`.
- It has the Toast's four types, `info`, `success`, `warning` and `error`, with the same icons and the same words.
- Its heading is a line of strong text, and a real heading when you give it a level.
- It never closes on its own. The close button is optional, and your app removes the alert and moves focus to what comes next.
- The page shows how to sum up a form's errors in an alert that takes focus and links to each field.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The shared announcer keeps every message that arrives while its region is still new, and says them in order. Before, a second message in the first 100ms could go unheard.
- The new `announceOnMount()` in the Button's `announce.ts` says a message that shows as its component mounts, even when a Button in it has only just added the region.
- The Toast, the Card and the Spinner now link to the Alert where it's the better choice.
