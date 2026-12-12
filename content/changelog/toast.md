---
title: The Toast
description: A new component page, on a toast that confirms something briefly, without taking focus, talking over screen readers or going away too soon.
date: 2026-12-12T10:00:00Z
category: Components
link:
  label: Read the Toast page
  to: /docs/components/toast
---

Toasts confirm something briefly, like "Changes saved", and they're where many accessibility problems hide: a message nobody hears behind a Dialog, an Undo that's gone before a keyboard user reaches it, a corner a magnifier user never sees. The Toast page walks you through building one that avoids all three, and says when a toast is the wrong tool.

## New

- One Toaster goes in your app's layout, and `toast()` shows a toast from anywhere, with a type: `info`, `success`, `warning` or `error`. The Alert will share these types.
- Every toast is polite, announced once through a region that's already in the page, with its type, its message and a hint for its action. It never takes focus.
- A toast shows for at least 6 seconds, longer for longer text, and pauses on hover, on focus and in the background. A toast with an action, a warning or an error stays until it's closed, and people can turn the time off.
- The stack is a landmark named "Notifications (F8)". `F8` reaches the newest toast, and focus goes back where it was when the last one closes.
- While a modal Dialog is open, toasts show and are announced inside it, so they stay heard and reachable.
- It comes with its own contract, live examples and a tested reference implementation.

## Improved

- The shared announcer is now heard inside an open Dialog, and a second message no longer reads the first one again. That reaches the Button, the Select, the Combobox, the Tag Group and the Textarea.
- The Dialog says which modal is on top, through a new `modal.ts`, and a `<dialog>` of your own can do the same.
- The Button and the Switch now link to the Toast, as a way to say a save worked.

## Changed

- `spinner/announce-outcome` now says how a wait went in a Toast when the wait had no status message of its own, like a loading Button's.
