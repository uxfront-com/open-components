---
title: The Drawer's examples run on Inkline
description: The Drawer page's examples and anatomy now show Inkline's Drawer, a real component built to follow this standard, in the framework you pick.
date: 2026-12-23T22:54:00Z
category: Components
link:
  label: Read the Drawer page
  to: /docs/components/drawer
---

The examples and the anatomy on the Drawer page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Drawer from [Inkline](https://inkline.io), as the Dialog's and the Calendar's do. You see the component in the same framework as its code.

## Improved

- Each example on the Drawer's UI and UX pages shows Inkline's Drawer in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Drawer's Overview is Inkline's, with a panel of its controls. It shows React when you pick Astro.
- The anatomy draws a large Inkline Drawer with the same seven parts as before.
- With Astro picked, each example shows its buttons and a closed drawer, and pressing a button does nothing, since Inkline's Astro preview runs no client code.
- The pages say where Inkline's Drawer differs: the `color` and `variant` it adds, its widths, its slide, its variables and how the page behind it can move.
- The DOM contract says that the root always has the `drawer` class, and that an implementation can add classes of its own.
