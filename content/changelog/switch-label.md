---
title: The Switch wraps its label
description: The Switch's label can now wrap it, as the Checkbox's does, and every DOM contract is checked against its reference implementation on every change.
date: 2026-12-10T12:00:00Z
category: Components
link:
  label: Read the Switch's DOM contract
  to: /docs/components/switch/ax#deterministic
---

The Switch and the Checkbox are both a checkbox with a label, and now they're built the same way. The Switch's root is a `<label>` that wraps the control, the track and the text, so you pass the label as its content and it needs no `id`.

## Improved

- `switch/visible-label` now reads "Every switch has a visible label, wrapping it or linked with `for`". The rule ID is the same, and a `<label for>` of your own, like the one the Field writes, still meets it.
- The Switch and the Checkbox render `value="on"` when you give them none. That's what HTML sends anyway, so forms get the same thing, and every framework renders the same markup.
- Each DOM contract now says that its root always has its base class, like `switch`, and that an implementation can add classes of its own.
- The Radio Group's `options` can hold other content beside a radio, like an Other option's Input.
- We render each reference implementation with its AX page's example on every change, and check that it renders the markup the page shows.
