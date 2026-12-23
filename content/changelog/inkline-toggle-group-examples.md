---
title: Toggle Group examples run on Inkline
description: The Toggle Group page's examples and anatomy now show Inkline's Toggle Group, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T15:17:00Z
category: Components
link:
  label: Read the Toggle Group page
  to: /docs/components/toggle-group
---

The examples and the anatomy on the Toggle Group page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Toggle Group from [Inkline](https://inkline.io), as the Link's and the Progress's do. You see the component in the same framework as its code.

## Improved

- Each example on the Toggle Group's UI and UX pages shows Inkline's Toggle Group in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Toggle Group's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws an Inkline Toggle Group with one item on, with its six parts: the group, the item, the control, the leading icon, the label and the focus ring.
- With Astro picked, pressing an item in a `multiple` example does nothing, since Inkline's Astro preview runs no client code.
- The examples follow the site's light or dark mode and grow with what they show.
- The pages say where Inkline's Toggle Group differs: the `color` and the `variant` it adds, its sizes, its contrast and the variables it doesn't have.
