---
title: The OTP Input
description: A new component page, on a one-time code field that people can type in, paste into and have filled in, and that a screen reader meets as one field.
date: 2026-12-23T03:35:00Z
category: Components
link:
  label: Read the OTP Input page
  to: /docs/components/otp-input
---

One-time codes are how a lot of people sign in, and many fields for them lose a pasted code and read out as six unnamed boxes. The OTP Input page walks you through building one from a single text field with its cells drawn behind the text, and says when a plain Input does the job.

## New

- A code goes in however people have it: typed, pasted with a space or a dash, or filled in by their phone. A whole code replaces what's there.
- Codes have 4 to 10 characters, digits alone or with letters. Groups are drawn with a dash that never gets into the value.
- It never submits its form. A `complete` event tells your app the code is all there, and the page shows how to check it then without surprising anyone.
- The page has the words for a short, a wrong and an expired code, and says what iOS and Android need in the text message.
- It comes with its own contract, live examples and a tested reference implementation.
