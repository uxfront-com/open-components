---
title: Context Menu examples run on Inkline
description: The Context Menu page's examples and anatomy now show Inkline's Context Menu, built to follow this standard, in the framework you pick.
date: 2026-12-24T08:45:00Z
category: Components
link:
  label: Read the Context Menu page
  to: /docs/components/context-menu
---

The examples and the anatomy on the Context Menu page used to run on our Vue reference implementation, whatever framework you picked for the code under them. They now show the Context Menu from [Inkline](https://inkline.io), as the Dropdown Menu's and the Command Palette's do. You see the component in the same framework as its code.

## Improved

- Each example on the Context Menu's UI and UX pages shows Inkline's Context Menu in the framework you pick in the Framework select. Vanilla shows React, since Inkline doesn't have Vanilla.
- The playground on the Overview is Inkline's, with a panel of controls for its parts. It shows React when you pick Astro.
- The anatomy draws an Inkline Context Menu with the same five parts as before.
- With Astro picked, a right-click brings up the browser's own menu, since Inkline's Astro preview runs no client code. The visible buttons still open their menus.
- The pages say where Inkline's Context Menu differs: the `color`, `variant` and `size` it adds, the variables it reads, its fade and its destructive items.
- The DOM contract says that an implementation can build its IDs from an item's text or number them, and what Inkline's menu gets when it opens.
