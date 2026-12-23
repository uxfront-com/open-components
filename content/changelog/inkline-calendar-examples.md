---
title: Calendar examples run on Inkline
description: The Calendar page's examples and anatomy now show Inkline's Calendar, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T16:05:00Z
category: Components
link:
  label: Read the Calendar page
  to: /docs/components/calendar
---

The examples and the anatomy on the Calendar page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Calendar from [Inkline](https://inkline.io), as the Link's and the Toggle Group's do. You see the component in the same framework as its code.

## Improved

- Each example on the Calendar's UI and UX pages shows Inkline's Calendar in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Calendar's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy has three more parts: the picked day, the focus ring and the root.
- With Astro picked, the examples show their dates and nothing can be picked, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Calendar differs: the `variant` it adds, its sizes, its colors and its markup.

## Fixed

- With `disabled`, the arrow keys in the reference implementation no longer turn the months. They still move between the days shown.
- The React examples that bind a `value` pass the type check, for a date and for a range.
