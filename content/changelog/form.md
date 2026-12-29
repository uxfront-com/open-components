---
title: The Form
description: A new component page, on a form that checks what people filled in, sums up what to fix and sends it once.
date: 2026-12-29T09:40:00Z
category: Components
link:
  label: Read the Form page
  to: /docs/components/form
---

Many forms fail quietly. The page doesn't move, an error shows up out of sight, or a second press pays twice. The Form page walks you through building one that says what went wrong, takes people to it and keeps what they typed.

## New

- After a failed submit, a summary lists every error with a link to its field. It takes focus, and an alert inside it says the errors.
- A field is checked once people leave it with a new value, and its error goes away as soon as they fix it.
- A second press while the form is being sent does nothing, so nothing is sent twice.
- Errors from your server show up in the same places as your own.
- You can check with a function, HTML's own constraints or any Standard Schema library, and use a form library if you have one.
- Until its script runs, it's a native form that sends its fields.
- It comes with 61 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Alert, Field and Form pages now give one answer on what's announced after a failed submit. `alert/error-summary` asks for the alert inside the summary, and `field/status-message` asks for a status message only when no summary says what happened.
- `checkbox-group/focus-on-error` and `otp-input/focus-on-error` now let focus go to a summary of the errors too.
- Every page that sends people to a form's summary links to the Form.
